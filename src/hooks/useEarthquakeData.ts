import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import {EarthquakeData, Filter} from '../types';

// USGS updates every feed each minute, but the longer ones are much bigger downloads (about 1 MB for a month)
export const REFRESH_MS: Record<Filter['period'], number> = {
    hour: 60_000,
    day: 60_000,
    week: 5 * 60_000,
    month: 15 * 60_000,
};

// Loads the feed for the filter, then keeps it up to date in the background
export const useEarthquakeData = (filter: Filter) => {
    const [data, setData] = useState<EarthquakeData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        // Aborted on filter change so a slow response can't overwrite a newer one
        const controller = new AbortController();
        const refreshMs = REFRESH_MS[filter.period];
        let refreshTimer: number | undefined;
        let isRefreshDue = false;

        const fetchEarthquakeData = async (isRefresh: boolean) => {
            const baseUrl = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary';
            const url = `${baseUrl}/${filter.magnitude}_${filter.period}.geojson`;
            if (!isRefresh) {
                setIsLoading(true);
                setHasError(false);
            }
            try {
                const response = await axios.get<EarthquakeData>(url, {
                    signal: controller.signal,
                    timeout: isRefresh ? refreshMs : 0, // A stuck refresh would stop all later ones
                });
                if (controller.signal.aborted) return;
                setData(response.data);
                setHasError(false);
            } catch (error) {
                if (controller.signal.aborted) return;
                console.error('Error fetching earthquake data:', error);
                if (!isRefresh) {
                    setData(null); // Don't show the previous filter's quakes under the new filter
                    setHasError(true);
                }
            }
            setIsLoading(false);
            refreshTimer = window.setTimeout(() => {
                isRefreshDue = true;
                refreshIfDue();
            }, refreshMs);
        };

        // Waits while the tab is hidden, then catches up as soon as it's shown again
        const refreshIfDue = () => {
            if (!isRefreshDue || document.hidden) return;
            isRefreshDue = false;
            fetchEarthquakeData(true);
        };

        fetchEarthquakeData(false);
        document.addEventListener('visibilitychange', refreshIfDue);
        return () => {
            controller.abort();
            window.clearTimeout(refreshTimer);
            document.removeEventListener('visibilitychange', refreshIfDue);
        };
    }, [filter, attempt]);

    const retry = useCallback(() => setAttempt((current) => current + 1), []);

    return { data, isLoading, hasError, retry };
};
