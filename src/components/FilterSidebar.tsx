import React from 'react';
import { Filter } from '../types';
import {Box, Button, ButtonGroup, FormControlLabel, IconButton, Link, Switch, Typography} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';

type FilterSidebarProps = {
    filter: Filter;
    setFilter: React.Dispatch<React.SetStateAction<Filter>>;
    showPlates: boolean;
    setShowPlates: React.Dispatch<React.SetStateAction<boolean>>;
    onClose?: () => void; // Shows a close button when the sidebar is in a drawer
};

const getMagnitudeLabel = (magnitude: string): string => {
    if (magnitude === 'significant' || magnitude === 'all') {
        return magnitude; // Preserve 'significant' and 'all' as-is
    }
    return `M${magnitude}+`; // Prepend 'M' for numeric magnitudes
};

export const FilterSidebar: React.FC<FilterSidebarProps> = ({ filter, setFilter, showPlates, setShowPlates, onClose }) => (
    <Box style={{ backgroundColor: '#213547', color: '#fff', padding: '1em', flexShrink: 0, flexGrow: onClose ? 1 : 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Typography variant={"h6"}>Earthquake Filters</Typography>
            {onClose && (
                <IconButton aria-label="Close filters" color="inherit" onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            )}
        </Box>
        <Box sx={{ marginTop: 2 }}>
            <Typography variant={"body1"}>Time Period</Typography>
            <ButtonGroup size="medium" variant="contained" orientation="vertical">
                {(['hour', 'day', 'week', 'month'] as Filter['period'][]).map((period) => (
                    <Button
                        key={period}
                        onClick={() => setFilter({ ...filter, period })}
                        style={{ display: 'block', margin: '5px 0' }}
                        variant={filter.period === period ? 'contained' : 'outlined'}
                    >
                        Past {period.charAt(0).toUpperCase() + period.slice(1)}
                    </Button>
                ))}
            </ButtonGroup>
        </Box>
        <Box sx={{ marginTop: 2 }}>
            <Typography variant={"body1"}>Magnitude</Typography>
            <ButtonGroup size="medium" variant="contained" orientation="vertical">
                {(['significant', '4.5', '2.5', '1.0', 'all'] as Filter['magnitude'][]).map((magnitude) => (
                    <Button
                        key={magnitude}
                        onClick={() => setFilter({ ...filter, magnitude })}
                        style={{ display: 'block', margin: '5px 0' }}
                        variant={filter.magnitude === magnitude ? 'contained' : 'outlined'}
                    >
                        {getMagnitudeLabel(magnitude)}
                    </Button>
                ))}
            </ButtonGroup>
        </Box>
        <Box sx={{ marginTop: 2 }}>
            <FormControlLabel
                control={<Switch checked={showPlates} onChange={(event) => setShowPlates(event.target.checked)} />}
                label="Plate boundaries"
            />
            <Typography variant="caption" sx={{ display: 'block' }}>
                Data:{' '}
                <Link href="https://github.com/fraxen/tectonicplates" target="_blank" rel="noopener" color="inherit">
                    Bird (2003), Nordpil
                </Link>
            </Typography>
        </Box>
    </Box>
);