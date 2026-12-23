import { EarthquakeData, EarthquakeFeature } from '../types';

export const NEW_FOR_MS = 10 * 60_000;

export type Arrivals = {
    feedUrl: string | undefined;
    arrivedAt: Map<string, number>; // By event ID. -Infinity for events that were in the first load.
    newIds: ReadonlySet<string>; // IDs of the events that arrived recently
};

export const NO_ARRIVALS: Arrivals = { feedUrl: undefined, arrivedAt: new Map(), newIds: new Set() };

// An event can have an ID from each network that reported it, and USGS can change which one is the main ID
const getAllIds = ({ id, properties }: EarthquakeFeature): string[] => (
    [id, ...(properties.ids ?? '').split(',').filter(Boolean)]
);

// Finds the events that were added by a refresh. Nothing is new when a different feed is loaded.
export const trackArrivals = (previous: Arrivals, data: EarthquakeData | null): Arrivals => {
    if (!data) return NO_ARRIVALS;

    const { url: feedUrl, generated } = data.metadata;
    const isRefresh = feedUrl === previous.feedUrl;
    const arrivedAt = new Map(isRefresh ? previous.arrivedAt : []);
    const newIds = new Set<string>();

    data.features.forEach((earthquake) => {
        const ids = getAllIds(earthquake);
        const knownId = ids.find((id) => arrivedAt.has(id));
        const arrival = knownId !== undefined ? arrivedAt.get(knownId)! : isRefresh ? generated : -Infinity;
        ids.forEach((id) => arrivedAt.set(id, arrival));
        if (generated - arrival < NEW_FOR_MS) newIds.add(earthquake.id);
    });

    return { feedUrl, arrivedAt, newIds };
};
