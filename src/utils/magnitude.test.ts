import { describe, expect, it } from 'vitest';
import { formatMagnitude, getMagnitudeColor, UNKNOWN_MAGNITUDE_COLOR } from './magnitude';

describe('getMagnitudeColor', () => {
    it.each([
        [9.1, '#ff0000'],
        [6, '#ff0000'],
        [5.99, '#ff5500'],
        [4.5, '#ff5500'],
        [4.49, '#ffaa00'],
        [2.5, '#ffaa00'],
        [2.49, '#aaff00'],
        [1, '#aaff00'],
        [0.99, '#00ff00'],
        [0, '#00ff00'],
        [-0.5, '#00ff00'],
    ])('colors M%s as %s', (magnitude, color) => {
        expect(getMagnitudeColor(magnitude)).toBe(color);
    });

    it.each([null, undefined])('uses the unknown color for %s', (magnitude) => {
        expect(getMagnitudeColor(magnitude)).toBe(UNKNOWN_MAGNITUDE_COLOR);
    });
});

describe('formatMagnitude', () => {
    it.each([
        [4.56, 'M4.6'],
        [5, 'M5.0'],
        [0, 'M0.0'],
        [-0.5, 'M-0.5'],
        [null, 'Unknown magnitude'],
    ])('formats %s as %s', (magnitude, text) => {
        expect(formatMagnitude(magnitude)).toBe(text);
    });
});
