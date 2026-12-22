type MagnitudeBand = {
    min: number; // Inclusive lower bound
    label: string;
    color: string;
};

// Ordered strongest first. Shared by the globe and its legend so they always agree.
export const MAGNITUDE_BANDS: MagnitudeBand[] = [
    { min: 6, label: 'M6.0+', color: '#ff0000' },
    { min: 4.5, label: 'M4.5 – 5.9', color: '#ff5500' },
    { min: 2.5, label: 'M2.5 – 4.4', color: '#ffaa00' },
    { min: 1, label: 'M1.0 – 2.4', color: '#aaff00' },
    { min: -Infinity, label: 'Below M1.0', color: '#00ff00' }, // Tiny quakes can have negative magnitudes
];

export const UNKNOWN_MAGNITUDE_COLOR = '#9e9e9e';

export const getMagnitudeColor = (magnitude: number | null | undefined): string => {
    if (magnitude == null) return UNKNOWN_MAGNITUDE_COLOR;
    return MAGNITUDE_BANDS.find((band) => magnitude >= band.min)?.color ?? UNKNOWN_MAGNITUDE_COLOR;
};

export const formatMagnitude = (magnitude: number | null | undefined): string => (
    magnitude == null ? 'Unknown magnitude' : `M${magnitude.toFixed(1)}`
);
