import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeEarthquake, NOW } from '../test/fixtures';
import { EarthquakeList } from './EarthquakeList';

const earthquakes = [
    makeEarthquake('old-strong', { mag: 6, time: NOW - 3000 }),
    makeEarthquake('unknown', { mag: null, time: NOW - 2000 }),
    makeEarthquake('negative', { mag: -0.5, time: NOW - 1000 }),
];

const NONE_NEW = new Set<string>();

const getRows = () => within(screen.getByRole('list')).getAllByRole('listitem').map((row) => row.textContent);

describe('EarthquakeList', () => {
    it('sorts by latest first, with the strongest pinned above', () => {
        render(<EarthquakeList earthquakes={earthquakes} newIds={NONE_NEW} onSelect={vi.fn()} onClose={vi.fn()} />);
        expect(getRows()).toEqual([
            expect.stringContaining('Place negative'),
            expect.stringContaining('Place unknown'),
            expect.stringContaining('Place old-strong'),
        ]);
        expect(screen.getAllByText(/Place old-strong/)).toHaveLength(2);
    });

    it('sorts by strongest, with unknown magnitudes last', async () => {
        render(<EarthquakeList earthquakes={earthquakes} newIds={NONE_NEW} onSelect={vi.fn()} onClose={vi.fn()} />);
        await userEvent.click(screen.getByRole('button', { name: 'strongest' }));
        expect(getRows()).toEqual([
            expect.stringContaining('Place old-strong'),
            expect.stringContaining('Place negative'),
            expect.stringContaining('Place unknown'),
        ]);
    });

    it('passes the clicked earthquake to onSelect', async () => {
        const onSelect = vi.fn();
        render(<EarthquakeList earthquakes={earthquakes} newIds={NONE_NEW} onSelect={onSelect} onClose={vi.fn()} />);
        await userEvent.click(screen.getByRole('button', { name: /Place negative/ }));
        expect(onSelect).toHaveBeenCalledExactlyOnceWith(earthquakes[2]);
    });

    it('shows 100 at a time', async () => {
        const many = Array.from({ length: 150 }, (_, index) => makeEarthquake(`q${index}`));
        render(<EarthquakeList earthquakes={many} newIds={NONE_NEW} onSelect={vi.fn()} onClose={vi.fn()} />);
        expect(getRows()).toHaveLength(100);
        await userEvent.click(screen.getByRole('button', { name: 'Show 100 more' }));
        expect(getRows()).toHaveLength(150);
        expect(screen.queryByRole('button', { name: 'Show 100 more' })).not.toBeInTheDocument();
    });

    it('says when there is nothing to show', () => {
        render(<EarthquakeList earthquakes={[]} newIds={NONE_NEW} onSelect={vi.fn()} onClose={vi.fn()} />);
        expect(screen.getByText('No events to show.')).toBeInTheDocument();
    });

    it('tags new earthquakes', () => {
        render(<EarthquakeList earthquakes={earthquakes} newIds={new Set(['negative'])} onSelect={vi.fn()} onClose={vi.fn()} />);
        expect(screen.getAllByText('New')).toHaveLength(1);
        expect(screen.getByRole('button', { name: /Place negative.*New/ })).toBeInTheDocument();
    });
});
