import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {EarthquakeData, Filter} from '../types';

export const useEarthquakeData = (filter: Filter) => {
    const [data, setData] = useState<EarthquakeData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        // Aborted on filter change so a slow response can't overwrite a newer one
        const controller = new AbortController();

        const fetchEarthquakeData = async () => {
            const baseUrl = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary';
            const url = `${baseUrl}/${filter.magnitude}_${filter.period}.geojson`;
            setIsLoading(true);
            setHasError(false);
            try {
                const response = await axios.get<EarthquakeData>(url, { signal: controller.signal });
                if (controller.signal.aborted) return;
                setData(response.data);
            } catch (error) {
                if (controller.signal.aborted) return;
                console.error('Error fetching earthquake data:', error);
                setData(null); // Don't show the previous filter's quakes under the new filter
                setHasError(true);
            }
            setIsLoading(false);
        };

        fetchEarthquakeData();
        return () => controller.abort();
    }, [filter, attempt]);

    const retry = useCallback(() => setAttempt((current) => current + 1), []);

    return { data, isLoading, hasError, retry };
};
