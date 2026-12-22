import React from 'react';
import { FilterSidebar } from './components/FilterSidebar';
import { GlobeErrorBoundary } from './components/GlobeErrorBoundary';
import { useEarthquakeData } from './hooks/useEarthquakeData';
import { Filter } from './types';
import { SMALL_SCREEN_QUERY } from './utils/layout';
import { Box, CircularProgress, Drawer, Fab, useMediaQuery } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';

// The globe library is most of the app's code, so it loads separately to let the page appear sooner
const EarthquakeGlobeView = React.lazy(() => (
    import('./components/EarthquakeGlobeView').then((module) => ({ default: module.EarthquakeGlobeView }))
));

const globePlaceholder = (
    <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' }}>
        <CircularProgress aria-label="Loading globe" />
    </Box>
);

const App: React.FC = () => {
    const isSmallScreen = useMediaQuery(SMALL_SCREEN_QUERY);
    const [filter, setFilter] = React.useState<Filter>({
        period: 'day',
        magnitude: 'all',
    });
    const [showPlates, setShowPlates] = React.useState(true);
    const [drawerIsOpen, setDrawerIsOpen] = React.useState(false);
    const closeDrawer = () => setDrawerIsOpen(false);

    const { data: earthquakeData, isLoading, hasError, retry } = useEarthquakeData(filter);

    const sidebarProps = { filter, setFilter, showPlates, setShowPlates };

    return (
        <Box style={{ display: 'flex', height: '100dvh' }}>
            {isSmallScreen ? (
                <>
                    <Fab
                        variant="extended"
                        color="primary"
                        aria-haspopup="dialog"
                        onClick={() => setDrawerIsOpen(true)}
                        sx={{ position: 'fixed', bottom: 16, right: 16 }}
                    >
                        <FilterListIcon sx={{ marginRight: 1 }} />
                        Filters
                    </Fab>
                    <Drawer
                        open={drawerIsOpen}
                        onClose={closeDrawer}
                        PaperProps={{ role: 'dialog', 'aria-label': 'Earthquake filters' }}
                    >
                        <FilterSidebar {...sidebarProps} onClose={closeDrawer} />
                    </Drawer>
                </>
            ) : (
                <FilterSidebar {...sidebarProps} />
            )}
            <GlobeErrorBoundary>
                <React.Suspense fallback={globePlaceholder}>
                    <EarthquakeGlobeView
                        earthquakeData={earthquakeData}
                        showPlates={showPlates}
                        isLoading={isLoading}
                        hasError={hasError}
                        onRetry={retry}
                    />
                </React.Suspense>
            </GlobeErrorBoundary>
        </Box>
    );
};

export default App;
