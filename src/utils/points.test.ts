import { describe, expect, it } from 'vitest';
import { makeEarthquake } from '../test/fixtures';
import { toGlobePoints } from './points';

describe('toGlobePoints', () => {
    it('reuses unchanged points, even after the globe adds its own fields', () => {
        const previous = toGlobePoints([makeEarthquake('a')], []);
        Object.assign(previous[0], { __threeObjPoint: {} });
        const next = toGlobePoints([makeEarthquake('new'), makeEarthquake('a')], previous);
        expect(next.map((point) => point.id)).toEqual(['new', 'a']);
        expect(next[1]).toBe(previous[0]);
    });

    it('replaces a point when USGS revises it', () => {
        const previous = toGlobePoints([makeEarthquake('a', { mag: 4.4 })], []);
        const [revised] = toGlobePoints([makeEarthquake('a', { mag: 4.6 })], previous);
        expect(revised).not.toBe(previous[0]);
        expect(revised).toMatchObject({ magnitude: 4.6, color: '#ff5500' });
    });

    it('drops points that left the feed', () => {
        const previous = toGlobePoints([makeEarthquake('a'), makeEarthquake('b')], []);
        expect(toGlobePoints([makeEarthquake('b')], previous)).toEqual([previous[1]]);
    });
});
