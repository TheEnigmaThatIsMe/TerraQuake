import { useEffect, useMemo, useState } from 'react';
import { GlobePoint } from '../types';

const PLAYBACK_MS = 20_000;
const TICK_MS = 200; // Each tick re-checks every point, which is slow with a month of data

// Replays points in the order they happened. Progress runs from 0 to 1, where 1 shows everything.
// The position is kept when the same feed refreshes, and goes back to the end when feedUrl changes.
export const useTimelapse = (points: GlobePoint[], endTime: number, feedUrl: string | undefined) => {
    const [progress, setProgress] = useState(1);
    const [isStarted, setIsStarted] = useState(false);
    const isPlaying = isStarted && progress < 1;

    useEffect(() => {
        setProgress(1);
        setIsStarted(false);
    }, [feedUrl]);

    useEffect(() => {
        if (!isPlaying) return;
        const timer = setInterval(() => {
            setProgress((current) => Math.min(1, current + TICK_MS / PLAYBACK_MS));
        }, TICK_MS);
        return () => clearInterval(timer);
    }, [isPlaying]);

    const startTime = useMemo(
        () => points.reduce((earliest, point) => Math.min(earliest, point.time), endTime),
        [points, endTime],
    );
    const currentTime = startTime + (endTime - startTime) * progress;

    // Reuses the same point objects, so the globe only animates the ones that change
    const visiblePoints = useMemo(
        () => (progress >= 1 ? points : points.filter((point) => point.time <= currentTime)),
        [points, progress, currentTime],
    );

    const togglePlaying = () => {
        if (!isPlaying && progress >= 1) setProgress(0); // Replay from the start
        setIsStarted(!isPlaying);
    };

    const seek = (newProgress: number) => {
        setIsStarted(false);
        setProgress(newProgress);
    };

    return { visiblePoints, currentTime, progress, isPlaying, togglePlaying, seek };
};
