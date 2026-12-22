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
    const [drawerIsOpen, setDrawerIsOpen] = React.useState(false);
    const closeDrawer = () => setDrawerIsOpen(false);

    const { data: earthquakeData, isLoading, hasError, retry } = useEarthquakeData(filter);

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
                        <FilterSidebar filter={filter} setFilter={setFilter} onClose={closeDrawer} />
                    </Drawer>
                </>
            ) : (
                <FilterSidebar filter={filter} setFilter={setFilter} />
            )}
            <EarthquakeGlobeView
                earthquakeData={earthquakeData}
                isLoading={isLoading}
                hasError={hasError}
                onRetry={retry}
            />
        </Box>
    );
};

export default App;
