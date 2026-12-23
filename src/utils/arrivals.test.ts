import { describe, expect, it } from 'vitest';
import { makeEarthquake, makeFeed, NOW } from '../test/fixtures';
import { NEW_FOR_MS, NO_ARRIVALS, trackArrivals } from './arrivals';

const a = makeEarthquake('a');
const b = makeEarthquake('b');
const loaded = trackArrivals(NO_ARRIVALS, makeFeed([a]));
const refreshed = trackArrivals(loaded, makeFeed([b, a], { generated: NOW + 60_000 }));

describe('trackArrivals', () => {
    it('treats nothing as new on the first load', () => {
        expect(loaded.newIds.size).toBe(0);
    });

    it('finds events added by a refresh', () => {
        expect([...refreshed.newIds]).toEqual(['b']);
    });

    it('gives the same result when run twice, as React does in development', () => {
        const again = trackArrivals(refreshed, makeFeed([b, a], { generated: NOW + 60_000 }));
        expect([...again.newIds]).toEqual(['b']);
    });

    it('stops treating events as new after a while', () => {
        const arrival = NOW + 60_000;
        const before = trackArrivals(refreshed, makeFeed([b, a], { generated: arrival + NEW_FOR_MS - 1 }));
        expect([...before.newIds]).toEqual(['b']);
        const after = trackArrivals(before, makeFeed([b, a], { generated: arrival + NEW_FOR_MS }));
        expect(after.newIds.size).toBe(0);
    });

    it('recognizes an event whose main ID changed', () => {
        const renamed = makeEarthquake('us1', { ids: ',us1,a,' });
        expect(trackArrivals(loaded, makeFeed([renamed])).newIds.size).toBe(0);
    });

    it('does not highlight an event that briefly dropped out of the feed', () => {
        const without = trackArrivals(loaded, makeFeed([]));
        expect(trackArrivals(without, makeFeed([a])).newIds.size).toBe(0);
    });

    it('starts over when the feed changes or fails to load', () => {
        expect(trackArrivals(refreshed, makeFeed([a, b], { url: 'week' })).newIds.size).toBe(0);
        expect(trackArrivals(trackArrivals(loaded, null), makeFeed([a, b])).newIds.size).toBe(0);
    });
});
