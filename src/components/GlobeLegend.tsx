import React from 'react';
import { Box, Typography } from '@mui/material';
import { MAGNITUDE_BANDS, UNKNOWN_MAGNITUDE_COLOR } from '../utils/magnitude';

const LEGEND_ITEMS = [
    ...MAGNITUDE_BANDS,
    { label: 'Unknown', color: UNKNOWN_MAGNITUDE_COLOR },
];

export const GlobeLegend: React.FC = () => (
    <Box
        sx={{
            position: 'absolute',
            bottom: 16,
            left: 16,
            maxWidth: 'calc(100% - 32px)',
            boxSizing: 'border-box',
            padding: 1.5,
            borderRadius: 1,
            color: '#fff',
            backgroundColor: 'rgba(33, 53, 71, 0.85)',
            pointerEvents: 'none', // Let drags and clicks reach the globe
        }}
    >
        <Typography variant="subtitle2">Magnitude (color)</Typography>
        {LEGEND_ITEMS.map(({ label, color }) => (
            <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 12, height: 12, borderRadius: '50%', flexShrink: 0, backgroundColor: color }} />
                <Typography variant="caption">{label}</Typography>
            </Box>
        ))}
        <Typography variant="subtitle2" sx={{ marginTop: 1 }}>Significance (height)</Typography>
        <Typography variant="caption">Taller = more significant</Typography>
    </Box>
);
