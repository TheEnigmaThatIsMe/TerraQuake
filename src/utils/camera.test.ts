import { describe, expect, it } from 'vitest';
import { DEFAULT_CAMERA_DISTANCE, getFittedCameraDistance } from './camera';

describe('getFittedCameraDistance', () => {
    it('uses the default distance on wide views', () => {
        expect(getFittedCameraDistance(1600, 900)).toBe(DEFAULT_CAMERA_DISTANCE);
    });

    it('moves further back as the view gets narrower', () => {
        const phone = getFittedCameraDistance(390, 844);
        expect(phone).toBeGreaterThan(DEFAULT_CAMERA_DISTANCE);
        expect(getFittedCameraDistance(320, 844)).toBeGreaterThan(phone);
    });
});
