import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { makeEarthquake, makeFeed, NOW } from './test/fixtures';
import { GlobePoint } from './types';

type GlobeProps = {
    pointsData: GlobePoint[];
    ringsData: GlobePoint[];
    onPointClick: (point: object) => void;
};

const globe = vi.hoisted(() => ({ props: null as unknown }));
const getGlobeProps = () => globe.props as GlobeProps;

// The real globe needs WebGL, which jsdom doesn't have
vi.mock('react-globe.gl', () => ({
    default: React.forwardRef((props: object, ref: React.Ref<object>) => {
        globe.props = props;
        React.useImperativeHandle(ref, () => ({ pointOfView: () => ({ lat: 0, lng: 0, altitude: 2.5 }) }));
        return null;
    }),
}));

describe('App', () => {
    afterEach(() => { vi.useRealTimers(); });

    beforeEach(() => {
        vi.spyOn(axios, 'get').mockResolvedValue({
            data: makeFeed([makeEarthquake('weak', { mag: 1.2 }), makeEarthquake('strong', { mag: 6.5, sig: 500 })]),
        });
    });

    it('plots the loaded earthquakes', async () => {
        render(<App />);
        expect(await screen.findByText('2 of 2 events')).toBeInTheDocument();
        expect(getGlobeProps().pointsData).toEqual([
            expect.objectContaining({ id: 'weak', color: '#aaff00', lat: 19.4, lng: -155.3 }),
            expect.objectContaining({ id: 'strong', color: '#ff0000', altitude: 0.2 }),
        ]);
    });

    it('loads the matching feed when a filter is picked', async () => {
        render(<App />);
        await screen.findByText('2 of 2 events');
        await userEvent.click(screen.getByRole('button', { name: 'Past Week' }));
        await userEvent.click(screen.getByRole('button', { name: 'M4.5+' }));
        await waitFor(() => expect(axios.get).toHaveBeenLastCalledWith(
            expect.stringContaining('/4.5_week.geojson'),
            expect.anything(),
        ));
    });

    it('opens the details for a clicked point', async () => {
        render(<App />);
        await screen.findByText('2 of 2 events');
        act(() => getGlobeProps().onPointClick(getGlobeProps().pointsData[1]));
        expect(within(screen.getByRole('dialog')).getByText('Place strong')).toBeInTheDocument();
    });

    it('shows an error that can be retried', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.mocked(axios.get).mockRejectedValueOnce(new Error('offline'));
        render(<App />);
        await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));
        expect(await screen.findByText('2 of 2 events')).toBeInTheDocument();
        expect(screen.queryByText("Couldn't load earthquake data.")).not.toBeInTheDocument();
    });

    it('keeps the time-lapse position and drawn points when the data refreshes', async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        const old = makeEarthquake('old', { time: NOW - 10_000 });
        const recent = makeEarthquake('recent', { time: NOW - 1000 });
        vi.mocked(axios.get)
            .mockResolvedValueOnce({ data: makeFeed([recent, old]) })
            .mockResolvedValueOnce({ data: structuredClone(makeFeed([makeEarthquake('new', { time: NOW }), recent, old])) });
        render(<App />);
        await screen.findByText('2 of 2 events');
        fireEvent.change(screen.getByRole('slider'), { target: { value: 0.5 } });
        expect(screen.getByText('1 of 2 events')).toBeInTheDocument();
        const [drawnPoint] = getGlobeProps().pointsData;

        await act(() => vi.advanceTimersByTimeAsync(60_000));
        expect(screen.getByText('1 of 3 events')).toBeInTheDocument();
        expect(screen.getByRole('slider')).toHaveValue('0.5');
        expect(getGlobeProps().pointsData[0]).toBe(drawnPoint);

        // The new event is highlighted once the time-lapse reaches it
        expect(getGlobeProps().ringsData).toEqual([]);
        fireEvent.change(screen.getByRole('slider'), { target: { value: 1 } });
        expect(getGlobeProps().ringsData.map((point) => point.id)).toEqual(['new']);
        expect(screen.getByText('Just added')).toBeInTheDocument();
    });
});
