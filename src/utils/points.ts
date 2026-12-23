import { EarthquakeFeature, GlobePoint } from '../types';
import { getMagnitudeColor } from './magnitude';

const toGlobePoint = ({ id, geometry, properties }: EarthquakeFeature): GlobePoint => {
    const [longitude, latitude] = geometry.coordinates;
    const significance = properties.sig ?? 0;

    return {
        id,
        lat: latitude,
        lng: longitude,
        altitude: significance / 2500, // typical values [0, 1000]
        radius: 0.2,
        color: getMagnitudeColor(properties.mag),
        magnitude: properties.mag,
        place: properties.place,
        time: properties.time,
    };
};

// Only checks the new point's fields, since the globe adds its own to the points it draws
const isSamePoint = (previous: GlobePoint, next: GlobePoint): boolean => (
    (Object.keys(next) as (keyof GlobePoint)[]).every((key) => previous[key] === next[key])
);

// The globe tracks points by object, so unchanged ones are reused to keep a refresh from redrawing them all
export const toGlobePoints = (earthquakes: EarthquakeFeature[], previousPoints: GlobePoint[]): GlobePoint[] => {
    const previousById = new Map(previousPoints.map((point) => [point.id, point]));

    return earthquakes.map((earthquake) => {
        const next = toGlobePoint(earthquake);
        const previous = previousById.get(next.id);
        return previous && isSamePoint(previous, next) ? previous : next;
    });
};
