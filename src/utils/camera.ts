const CAMERA_FOV_DEGREES = 50; // Vertical field of view used by react-globe.gl
const MAX_WIDTH_FILL = 0.85; // Share of the view's width the globe may fill, leaving room for the bars

// Camera distances are measured from the globe's center, in globe radii
export const DEFAULT_CAMERA_DISTANCE = 3.5;

// The default distance only fits the globe to the view's height, so narrow views need to be further back
export const getFittedCameraDistance = (width: number, height: number): number => {
    const halfHeight = Math.tan((CAMERA_FOV_DEGREES / 2) * (Math.PI / 180));
    const globeAngle = Math.atan(halfHeight * (width / height) * MAX_WIDTH_FILL);
    return Math.max(DEFAULT_CAMERA_DISTANCE, 1 / Math.sin(globeAngle));
};
