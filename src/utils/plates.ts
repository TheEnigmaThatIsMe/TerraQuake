export const PLATE_BOUNDARY_COLOR = '#80d8ff';

export const getPathLng = (point: number[]) => point[0];
export const getPathLat = (point: number[]) => point[1];

// Boundaries are arrays of points. Ignoring them keeps them from blocking clicks on nearby quakes.
export const isPointerTarget = (_object: object, data?: object) => !Array.isArray(data);
