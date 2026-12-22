import React from 'react';
import { FilterSidebar } from './components/FilterSidebar';
import { EarthquakeGlobeView } from './components/EarthquakeGlobeView';
import { useEarthquakeData } from './hooks/useEarthquakeData';
import { Filter } from './types';
import { Box, Drawer, Fab, useMediaQuery } from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';

const App: React.FC = () => {
    const isSmallScreen = useMediaQuery('(max-width:850px)');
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
            <EarthquakeGlobeView
                earthquakeData={earthquakeData}
                showPlates={showPlates}
                isLoading={isLoading}
                hasError={hasError}
                onRetry={retry}
            />
        </Box>
    );
};

export default App;
