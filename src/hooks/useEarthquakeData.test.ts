import { act, renderHook } from '@testing-library/react';
import axios from 'axios';
import { afterEach, beforeEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { makeEarthquake, makeFeed } from '../test/fixtures';
import { EarthquakeData, Filter } from '../types';
import { REFRESH_MS, useEarthquakeData } from './useEarthquakeData';

const DAY: Filter = { period: 'day', magnitude: 'all' };
const WEEK: Filter = { period: 'week', magnitude: '4.5' };

let get: MockInstance<typeof axios.get>;
const respondWith = (data: EarthquakeData) => get.mockResolvedValueOnce({ data });
const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const setHidden = (isHidden: boolean) => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(isHidden);
    act(() => { document.dispatchEvent(new Event('visibilitychange')); });
};
const flush = () => act(() => vi.advanceTimersByTimeAsync(0));
const renderData = () => renderHook((filter: Filter) => useEarthquakeData(filter), { initialProps: DAY });

describe('useEarthquakeData', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        get = vi.spyOn(axios, 'get').mockReturnValue(new Promise(() => {})); // Never responds, unless a test says so
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => { vi.useRealTimers(); });

    it('loads the feed for the filter', async () => {
        const feed = makeFeed([makeEarthquake('a')]);
        respondWith(feed);
        const { result } = renderData();
        expect(result.current.isLoading).toBe(true);
        await flush();
        expect(get.mock.calls[0][0]).toBe('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson');
        expect(result.current).toMatchObject({ data: feed, isLoading: false, hasError: false });
    });

    it('ignores a slow response for the previous filter', async () => {
        let respondSlowly: (response: { data: EarthquakeData }) => void = () => {};
        get.mockReturnValueOnce(new Promise((resolve) => { respondSlowly = resolve; }));
        const { result, rerender } = renderData();

        const weekFeed = makeFeed([makeEarthquake('week')]);
        respondWith(weekFeed);
        rerender(WEEK);
        await flush();
        expect(get.mock.calls[0][1]?.signal?.aborted).toBe(true);
        expect(get.mock.calls[1][0]).toMatch(/\/4\.5_week\.geojson$/);

        respondSlowly({ data: makeFeed([makeEarthquake('day')]) });
        await flush();
        expect(result.current.data).toEqual(weekFeed);
    });

    it('clears the previous data on failure, then loads on retry', async () => {
        respondWith(makeFeed([makeEarthquake('a')]));
        const { result, rerender } = renderData();
        await flush();

        get.mockRejectedValueOnce(new Error('offline'));
        rerender(WEEK);
        await flush();
        expect(result.current).toMatchObject({ data: null, isLoading: false, hasError: true });

        const feed = makeFeed([makeEarthquake('b')]);
        respondWith(feed);
        act(() => result.current.retry());
        expect(result.current).toMatchObject({ isLoading: true, hasError: false });
        await flush();
        expect(result.current).toMatchObject({ data: feed, isLoading: false, hasError: false });
    });

    describe('auto-refresh', () => {
        const first = makeFeed([makeEarthquake('a')]);
        const second = makeFeed([makeEarthquake('b'), makeEarthquake('a')]);

        it('replaces the data every minute without a loading state', async () => {
            respondWith(first);
            const { result } = renderData();
            await flush();
            let respond: (response: { data: EarthquakeData }) => void = () => {};
            get.mockReturnValueOnce(new Promise((resolve) => { respond = resolve; }));

            await advance(REFRESH_MS.day - 1);
            expect(get).toHaveBeenCalledTimes(1);
            await advance(1);
            expect(get).toHaveBeenCalledTimes(2);
            expect(result.current).toMatchObject({ data: first, isLoading: false });

            respond({ data: second });
            await flush();
            expect(result.current).toMatchObject({ data: second, isLoading: false });

            await advance(REFRESH_MS.day);
            expect(get).toHaveBeenCalledTimes(3);
        });

        it('keeps the data when a refresh fails, and tries again', async () => {
            respondWith(first);
            const { result } = renderData();
            await flush();

            get.mockRejectedValueOnce(new Error('offline'));
            await advance(REFRESH_MS.day);
            expect(result.current).toMatchObject({ data: first, isLoading: false, hasError: false });

            respondWith(second);
            await advance(REFRESH_MS.day);
            expect(result.current.data).toEqual(second);
        });

        it('recovers by itself when the first load failed', async () => {
            get.mockRejectedValueOnce(new Error('offline'));
            const { result } = renderData();
            await flush();
            expect(result.current.hasError).toBe(true);

            respondWith(first);
            await advance(REFRESH_MS.day);
            expect(result.current).toMatchObject({ data: first, hasError: false });
        });

        it('waits while the tab is hidden, then catches up once', async () => {
            respondWith(first);
            renderData();
            await flush();

            setHidden(true);
            await advance(REFRESH_MS.day * 5);
            expect(get).toHaveBeenCalledTimes(1);

            setHidden(false);
            setHidden(true);
            setHidden(false);
            expect(get).toHaveBeenCalledTimes(2);
        });

        it('does not refresh early when the tab is shown again', async () => {
            respondWith(first);
            renderData();
            await flush();
            await advance(REFRESH_MS.day / 2);
            setHidden(true);
            setHidden(false);
            expect(get).toHaveBeenCalledTimes(1);
        });

        it('refreshes only the current filter, at its own rate', async () => {
            respondWith(first);
            const { rerender } = renderData();
            await flush();
            respondWith(second);
            rerender(WEEK);
            await flush();

            await advance(REFRESH_MS.week - 1);
            expect(get).toHaveBeenCalledTimes(2);
            await advance(1);
            expect(get).toHaveBeenCalledTimes(3);
            expect(get.mock.calls[2][0]).toMatch(/\/4\.5_week\.geojson$/);
        });

        it('stops after unmounting', async () => {
            respondWith(first);
            const { unmount } = renderData();
            await flush();
            unmount();
            await advance(REFRESH_MS.day * 2);
            expect(get).toHaveBeenCalledTimes(1);
        });
    });
});
