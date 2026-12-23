import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makePoint, NOW } from '../test/fixtures';
import { GlobePoint } from '../types';
import { useTimelapse } from './useTimelapse';

const points = [makePoint('first', NOW - 1000), makePoint('middle', NOW - 500), makePoint('last', NOW)];

const renderTimelapse = () => renderHook(
    (props: { points: GlobePoint[]; endTime: number; feedUrl: string }) => useTimelapse(props.points, props.endTime, props.feedUrl),
    { initialProps: { points, endTime: NOW, feedUrl: 'day' } },
);

describe('useTimelapse', () => {
    beforeEach(() => { vi.useFakeTimers(); });
    afterEach(() => { vi.useRealTimers(); });

    it('starts at the end with every point visible', () => {
        const { result } = renderTimelapse();
        expect(result.current.progress).toBe(1);
        expect(result.current.isPlaying).toBe(false);
        expect(result.current.visiblePoints).toBe(points);
    });

    it('shows only points up to the current time, reusing the same objects', () => {
        const { result } = renderTimelapse();
        act(() => result.current.seek(0.6));
        expect(result.current.currentTime).toBe(NOW - 400);
        expect(result.current.visiblePoints).toHaveLength(2);
        expect(result.current.visiblePoints[0]).toBe(points[0]);
    });

    it('replays from the start and stops at the end', () => {
        const { result } = renderTimelapse();
        act(() => result.current.togglePlaying());
        expect(result.current.progress).toBe(0);
        expect(result.current.isPlaying).toBe(true);
        act(() => { vi.advanceTimersByTime(10_000); });
        expect(result.current.progress).toBeCloseTo(0.5);
        act(() => { vi.advanceTimersByTime(11_000); });
        expect(result.current.progress).toBe(1);
        expect(result.current.isPlaying).toBe(false);
    });

    it('pauses and resumes from the same position', () => {
        const { result } = renderTimelapse();
        act(() => result.current.togglePlaying());
        act(() => { vi.advanceTimersByTime(5000); });
        act(() => result.current.togglePlaying());
        const paused = result.current.progress;
        act(() => { vi.advanceTimersByTime(5000); });
        expect(result.current.progress).toBe(paused);
        act(() => result.current.togglePlaying());
        expect(result.current.progress).toBe(paused);
        expect(result.current.isPlaying).toBe(true);
    });

    it('goes back to the end when the feed changes', () => {
        const { result, rerender } = renderTimelapse();
        act(() => result.current.seek(0.5));
        rerender({ points: [makePoint('other', NOW - 100)], endTime: NOW, feedUrl: 'week' });
        expect(result.current.progress).toBe(1);
    });

    it('keeps the position when the same feed refreshes', () => {
        const { result, rerender } = renderTimelapse();
        act(() => result.current.seek(0.5));
        rerender({ points: [...points, makePoint('new', NOW + 100)], endTime: NOW + 100, feedUrl: 'day' });
        expect(result.current.progress).toBe(0.5);
    });

    it('keeps playing when the same feed refreshes', () => {
        const { result, rerender } = renderTimelapse();
        act(() => result.current.togglePlaying());
        act(() => { vi.advanceTimersByTime(5000); });
        rerender({ points: [...points], endTime: NOW + 100, feedUrl: 'day' });
        expect(result.current.isPlaying).toBe(true);
        act(() => { vi.advanceTimersByTime(5000); });
        expect(result.current.progress).toBeCloseTo(0.5);
    });

    it('shows new points straight away when at the end', () => {
        const { result, rerender } = renderTimelapse();
        const refreshed = [...points, makePoint('new', NOW + 100)];
        rerender({ points: refreshed, endTime: NOW + 100, feedUrl: 'day' });
        expect(result.current.visiblePoints).toBe(refreshed);
    });
});
