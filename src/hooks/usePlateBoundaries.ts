import { useEffect, useState } from 'react';

export type PlateBoundary = number[][]; // [longitude, latitude] pairs

const NO_BOUNDARIES: PlateBoundary[] = [];

// Loaded on demand, so the data doesn't slow down the first page load
export const usePlateBoundaries = (isEnabled: boolean): PlateBoundary[] => {
    const [boundaries, setBoundaries] = useState(NO_BOUNDARIES);

    useEffect(() => {
        if (!isEnabled) return;
        import('../data/plateBoundaries.json')
            .then((module) => setBoundaries(module.default))
            .catch((error) => console.error('Error loading plate boundaries:', error));
    }, [isEnabled]);

    return isEnabled ? boundaries : NO_BOUNDARIES;
};
