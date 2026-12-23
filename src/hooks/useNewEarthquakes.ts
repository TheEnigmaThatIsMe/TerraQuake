import { useMemo, useRef } from 'react';
import { EarthquakeData } from '../types';
import { NO_ARRIVALS, trackArrivals } from '../utils/arrivals';

// Returns the IDs of events that arrived in the last few minutes, while the page was open
export const useNewEarthquakes = (data: EarthquakeData | null): ReadonlySet<string> => {
    const arrivalsRef = useRef(NO_ARRIVALS);

    return useMemo(() => {
        arrivalsRef.current = trackArrivals(arrivalsRef.current, data);
        return arrivalsRef.current.newIds;
    }, [data]);
};
