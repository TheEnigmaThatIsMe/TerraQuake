import React, { useEffect, useMemo, useRef, useState } from 'react';
import Globe, { GlobeMethods } from 'react-globe.gl';
import { Alert, Box, Button, CircularProgress, Drawer, Fab, useMediaQuery } from '@mui/material';
import ListIcon from '@mui/icons-material/List';
import { EarthquakeData, EarthquakeFeature, GlobePoint } from '../types';
import { EarthquakeDetailsModal } from './EarthquakeDetailsModal';
import { EarthquakeList } from './EarthquakeList';
import { GlobeLegend } from './GlobeLegend';
import { TimelapseControls } from './TimelapseControls';
import { usePlateBoundaries } from '../hooks/usePlateBoundaries';
import { useNewEarthquakes } from '../hooks/useNewEarthquakes';
import { useTimelapse } from '../hooks/useTimelapse';
import { DEFAULT_CAMERA_DISTANCE, getFittedCameraDistance } from '../utils/camera';
import { SMALL_SCREEN_QUERY } from '../utils/layout';
import { getPathLat, getPathLng, isPointerTarget, PLATE_BOUNDARY_COLOR } from '../utils/plates';
import { toGlobePoints } from '../utils/points';
import { getPointTooltip } from '../utils/tooltip';

const FLY_MS = 1000;
const NO_EARTHQUAKES: EarthquakeFeature[] = [];

const getPathColor = () => PLATE_BOUNDARY_COLOR;

// Rings fade out as they spread, slowly at first so they stay easy to see
const getRingColor = () => (progress: number) => `rgba(255, 255, 255, ${Math.sqrt(1 - progress)})`;

type EarthquakeGlobeViewProps = {
    earthquakeData: EarthquakeData | null;
    showPlates: boolean;
    isLoading: boolean;
    hasError: boolean;
    onRetry: () => void;
};

export const EarthquakeGlobeView: React.FC<EarthquakeGlobeViewProps> = ({ earthquakeData, showPlates, isLoading, hasError, onRetry }) => {
    const globeRef = useRef<GlobeMethods | undefined>(undefined);
    const containerRef = useRef<HTMLDivElement>(null);
    const fittedDistanceRef = useRef(DEFAULT_CAMERA_DISTANCE);
    const [size, setSize] = useState({ width: 0, height: 0 });
    const [selectedEarthquake, setSelectedEarthquake] = useState<EarthquakeFeature | null>(null);
    const [modalIsOpen, setModalIsOpen] = useState(false);
    const isSmallScreen = useMediaQuery(SMALL_SCREEN_QUERY);
    const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
    const [listIsOpen, setListIsOpen] = useState(() => window.innerWidth >= 1200); // Only if there's room beside the globe
    const flyTimerRef = useRef<number>();

    const previousPointsRef = useRef<GlobePoint[]>([]);
    const points = useMemo(() => {
        previousPointsRef.current = toGlobePoints(earthquakeData?.features ?? NO_EARTHQUAKES, previousPointsRef.current);
        return previousPointsRef.current;
    }, [earthquakeData]);
    const plateBoundaries = usePlateBoundaries(showPlates);
    const timelapse = useTimelapse(points, earthquakeData?.metadata.generated ?? 0, earthquakeData?.metadata.url);
    const newIds = useNewEarthquakes(earthquakeData);
    const newPoints = useMemo(
        () => timelapse.visiblePoints.filter((point) => newIds.has(point.id)),
        [timelapse.visiblePoints, newIds],
    );

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            setSize({ width, height });
        });
        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const globe = globeRef.current;
        if (!globe || !size.width || !size.height) return;

        // Scale the current distance instead of resetting it, so resizing keeps the user's zoom
        const fittedDistance = getFittedCameraDistance(size.width, size.height);
        const scale = fittedDistance / fittedDistanceRef.current;
        if (scale === 1) return;
        fittedDistanceRef.current = fittedDistance;
        globe.pointOfView({ altitude: (globe.pointOfView().altitude + 1) * scale - 1 });
    }, [size]);

    useEffect(() => () => window.clearTimeout(flyTimerRef.current), []);

    const showDetails = (earthquake: EarthquakeFeature) => {
        window.clearTimeout(flyTimerRef.current);
        setSelectedEarthquake(earthquake);
        setModalIsOpen(true);
    };

    const handleListSelect = (earthquake: EarthquakeFeature) => {
        const [lng, lat] = earthquake.geometry.coordinates;
        const flyMs = prefersReducedMotion ? 0 : FLY_MS;

        if (isSmallScreen) setListIsOpen(false);
        if (earthquake.properties.time > timelapse.currentTime) timelapse.seek(1); // Not shown yet at this point in the time-lapse
        globeRef.current?.pointOfView({ lat, lng }, flyMs);

        // Wait for the globe to arrive, since the details cover it
        window.clearTimeout(flyTimerRef.current);
        flyTimerRef.current = window.setTimeout(() => showDetails(earthquake), flyMs);
    };

    const handleClick = (_point: object) => {
        const globePoint = _point as GlobePoint;
        const earthquake = earthquakeData?.features.find(
            (feature) => feature.id === globePoint.id
        ) || null;
        if (earthquake) showDetails(earthquake);
    };

    const closeModal = () => {
        setModalIsOpen(false);
        setSelectedEarthquake(null);
    };

    const closeList = () => setListIsOpen(false);
    const earthquakeList = (
        <EarthquakeList
            earthquakes={earthquakeData?.features ?? NO_EARTHQUAKES}
            newIds={newIds}
            onSelect={handleListSelect}
            onClose={closeList}
        />
    );

    return (
        <>
            <Box ref={containerRef} sx={{ position: 'relative', flex: 1, minWidth: 0, overflow: 'hidden' }}>
                <Globe
                    ref={globeRef}
                    globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                    bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                    backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
                    pointsData={timelapse.visiblePoints}
                    pointAltitude="altitude"
                    pointColor="color"
                    pointRadius="radius"
                    pointLabel={getPointTooltip}
                    onPointClick={handleClick}
                    pathsData={plateBoundaries}
                    pathPointLat={getPathLat}
                    pathPointLng={getPathLng}
                    pathPointAlt={0.002}
                    pathColor={getPathColor}
                    pathTransitionDuration={0}
                    ringsData={newPoints}
                    ringColor={getRingColor}
                    ringMaxRadius={4}
                    ringPropagationSpeed={prefersReducedMotion ? 0 : 2.5} // 0 draws one still ring
                    ringRepeatPeriod={prefersReducedMotion ? 0 : 1200}
                    pointerEventsFilter={isPointerTarget}
                    animateIn={true}
                    width={size.width}
                    height={size.height}
                />
                <GlobeLegend showPlates={showPlates} showNew={newPoints.length > 0} />
                {!isLoading && points.length > 0 && (
                    <TimelapseControls
                        currentTime={timelapse.currentTime}
                        progress={timelapse.progress}
                        isPlaying={timelapse.isPlaying}
                        visibleCount={timelapse.visiblePoints.length}
                        totalCount={points.length}
                        onTogglePlaying={timelapse.togglePlaying}
                        onSeek={timelapse.seek}
                    />
                )}
                {isLoading && (
                    <CircularProgress
                        aria-label="Loading earthquakes"
                        sx={{ position: 'absolute', top: 16, right: 16 }}
                    />
                )}
                {hasError && (
                    <Alert
                        severity="error"
                        action={<Button color="inherit" size="small" onClick={onRetry}>Retry</Button>}
                        sx={{ position: 'absolute', top: 16, left: 16, right: 16 }}
                    >
                        Couldn't load earthquake data.
                    </Alert>
                )}
                <EarthquakeDetailsModal
                    selectedEarthquake={selectedEarthquake}
                    modalIsOpen={modalIsOpen}
                    closeModal={closeModal}
                />
            </Box>
            {isSmallScreen ? (
                <Drawer
                    anchor="right"
                    open={listIsOpen}
                    onClose={closeList}
                    PaperProps={{ role: 'dialog', 'aria-label': 'Earthquake list' }}
                >
                    {earthquakeList}
                </Drawer>
            ) : listIsOpen && earthquakeList}
            {(isSmallScreen || !listIsOpen) && (
                <Fab
                    variant="extended"
                    color="primary"
                    onClick={() => setListIsOpen(true)}
                    sx={{ position: 'fixed', bottom: isSmallScreen ? 80 : 16, right: 16 }} // Above the Filters button on small screens
                >
                    <ListIcon sx={{ marginRight: 1 }} />
                    List
                </Fab>
            )}
        </>
    );
};
