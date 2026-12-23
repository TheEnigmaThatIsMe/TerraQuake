import { EarthquakeData, EarthquakeFeature, GlobePoint } from '../types';

export const NOW = Date.UTC(2026, 0, 15, 12);

export const makeEarthquake = (id: string, properties: Partial<EarthquakeFeature['properties']> = {}): EarthquakeFeature => ({
    type: 'Feature',
    id,
    properties: {
        mag: 3,
        place: `Place ${id}`,
        time: NOW - 60_000,
        updated: NOW,
        tz: null,
        url: `https://earthquake.usgs.gov/earthquakes/eventpage/${id}`,
        detail: '',
        status: 'reviewed',
        sig: 100,
        net: 'us',
        code: id,
        ids: `,${id},`,
        sources: ',us,',
        types: ',origin,',
        magType: 'ml',
        type: 'earthquake',
        ...properties,
    },
    geometry: { type: 'Point', coordinates: [-155.3, 19.4, 1.5] },
});

export const makeFeed = (features: EarthquakeFeature[], metadata: Partial<EarthquakeData['metadata']> = {}): EarthquakeData => ({
    type: 'FeatureCollection',
    metadata: {
        generated: NOW,
        url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
        title: 'USGS All Earthquakes, Past Day',
        api: '2.4.0',
        count: features.length,
        status: 200,
        ...metadata,
    },
    bbox: [0, 0, 0, 0, 0, 0],
    features,
});

export const makePoint = (id: string, time: number): GlobePoint => ({
    id, time, altitude: 0.04, color: '#ffaa00', lat: 19.4, lng: -155.3, magnitude: 3, place: `Place ${id}`, radius: 0.2,
});
