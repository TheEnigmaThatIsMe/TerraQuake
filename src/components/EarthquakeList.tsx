import React, { useMemo, useState } from 'react';
import { Box, Button, ButtonGroup, Chip, IconButton, List, ListItem, ListItemButton, ListItemText, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { EarthquakeFeature } from '../types';
import { formatMagnitude, getMagnitudeColor } from '../utils/magnitude';

type EarthquakeListProps = {
    earthquakes: EarthquakeFeature[];
    newIds: ReadonlySet<string>;
    onSelect: (earthquake: EarthquakeFeature) => void;
    onClose: () => void;
};

type SortOrder = 'latest' | 'strongest';

const PAGE_SIZE = 100; // A month can have over 10,000 events, too many to render at once

const compareBy: Record<SortOrder, (a: EarthquakeFeature, b: EarthquakeFeature) => number> = {
    latest: (a, b) => b.properties.time - a.properties.time,
    // Unknown magnitudes go last. Negative magnitudes are real, so they can't default to 0.
    strongest: (a, b) => (b.properties.mag ?? -99) - (a.properties.mag ?? -99),
};

type EarthquakeRowProps = {
    earthquake: EarthquakeFeature;
    isNew: boolean;
    onSelect: (earthquake: EarthquakeFeature) => void;
};

const EarthquakeRow: React.FC<EarthquakeRowProps> = ({ earthquake, isNew, onSelect }) => {
    const { mag, place, time, type } = earthquake.properties;
    const timeLabel = new Date(time).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

    return (
        <ListItemButton onClick={() => onSelect(earthquake)} sx={{ gap: 1.5, paddingX: 2 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', flexShrink: 0, backgroundColor: getMagnitudeColor(mag) }} />
            <ListItemText
                primary={`${formatMagnitude(mag)} · ${place ?? 'Unknown location'}`}
                secondary={type === 'earthquake' ? timeLabel : `${timeLabel} · ${type}`}
                primaryTypographyProps={{ variant: 'body2' }}
                secondaryTypographyProps={{ variant: 'caption', color: 'rgba(255, 255, 255, 0.7)' }}
            />
            {isNew && <Chip label="New" size="small" color="primary" />}
        </ListItemButton>
    );
};

export const EarthquakeList: React.FC<EarthquakeListProps> = ({ earthquakes, newIds, onSelect, onClose }) => {
    const [sortOrder, setSortOrder] = useState<SortOrder>('latest');
    const [shownCount, setShownCount] = useState(PAGE_SIZE);

    const sorted = useMemo(() => [...earthquakes].sort(compareBy[sortOrder]), [earthquakes, sortOrder]);
    const strongest = useMemo(() => [...earthquakes].sort(compareBy.strongest)[0], [earthquakes]);

    const changeSortOrder = (order: SortOrder) => {
        setSortOrder(order);
        setShownCount(PAGE_SIZE);
    };

    return (
        <Box
            component="section"
            aria-label="Earthquake list"
            sx={{
                width: 300,
                maxWidth: '100%',
                height: '100%',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                color: '#fff',
                backgroundColor: '#213547',
            }}
        >
            <Box sx={{ padding: 2, paddingBottom: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography variant="h6">{earthquakes.length.toLocaleString()} Events</Typography>
                    <IconButton aria-label="Close list" color="inherit" onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                </Box>
                <ButtonGroup size="small" fullWidth aria-label="Sort by" sx={{ marginTop: 1 }}>
                    {(['latest', 'strongest'] as SortOrder[]).map((order) => (
                        <Button
                            key={order}
                            aria-pressed={sortOrder === order}
                            variant={sortOrder === order ? 'contained' : 'outlined'}
                            onClick={() => changeSortOrder(order)}
                        >
                            {order}
                        </Button>
                    ))}
                </ButtonGroup>
            </Box>
            {strongest && sortOrder !== 'strongest' && (
                <Box sx={{ borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}>
                    <Typography variant="overline" sx={{ paddingX: 2 }}>Strongest</Typography>
                    <EarthquakeRow earthquake={strongest} isNew={newIds.has(strongest.id)} onSelect={onSelect} />
                </Box>
            )}
            <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                {sorted.length === 0 && (
                    <Typography variant="body2" sx={{ padding: 2 }}>No events to show.</Typography>
                )}
                <List disablePadding>
                    {sorted.slice(0, shownCount).map((earthquake) => (
                        <ListItem key={earthquake.id} disablePadding>
                            <EarthquakeRow earthquake={earthquake} isNew={newIds.has(earthquake.id)} onSelect={onSelect} />
                        </ListItem>
                    ))}
                </List>
                {sorted.length > shownCount && (
                    <Button fullWidth onClick={() => setShownCount(shownCount + PAGE_SIZE)}>
                        Show {PAGE_SIZE} more
                    </Button>
                )}
            </Box>
        </Box>
    );
};
