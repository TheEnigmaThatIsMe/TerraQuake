import { describe, expect, it } from 'vitest';
import { makePoint, NOW } from '../test/fixtures';
import { getPointTooltip } from './tooltip';

describe('getPointTooltip', () => {
    it('shows the magnitude, place and time', () => {
        const tooltip = getPointTooltip(makePoint('a', NOW));
        expect(tooltip).toContain('M3.0');
        expect(tooltip).toContain('Place a');
        expect(tooltip).toContain(new Date(NOW).toLocaleString());
    });

    it('escapes HTML from the feed', () => {
        const tooltip = getPointTooltip({ ...makePoint('a', NOW), place: '<img src="x" onerror="alert(1)"> & more' });
        expect(tooltip).toContain('&lt;img src=&quot;x&quot; onerror=&quot;alert(1)&quot;&gt; &amp; more');
        expect(tooltip).not.toContain('<img');
    });

    it('handles a missing place and magnitude', () => {
        const tooltip = getPointTooltip({ ...makePoint('a', NOW), place: null, magnitude: null });
        expect(tooltip).toContain('Unknown magnitude');
        expect(tooltip).toContain('Unknown location');
    });
});
