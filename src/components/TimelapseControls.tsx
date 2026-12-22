import React from 'react';
import { Box, IconButton, Slider, Typography } from '@mui/material';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

type TimelapseControlsProps = {
    currentTime: number;
    progress: number;
    isPlaying: boolean;
    visibleCount: number;
    totalCount: number;
    onTogglePlaying: () => void;
    onSeek: (progress: number) => void;
};

export const TimelapseControls: React.FC<TimelapseControlsProps> = ({
    currentTime, progress, isPlaying, visibleCount, totalCount, onTogglePlaying, onSeek,
}) => {
    const timeLabel = new Date(currentTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

    return (
        <Box
            sx={{
                position: 'absolute',
                top: 16,
                left: 0,
                right: 0,
                marginX: 'auto',
                width: 'calc(100% - 32px)',
                maxWidth: 480,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                paddingY: 0.5,
                paddingLeft: 1,
                paddingRight: 2.5,
                borderRadius: 1,
                color: '#fff',
                backgroundColor: 'rgba(33, 53, 71, 0.85)',
            }}
        >
            <IconButton
                color="inherit"
                aria-label={isPlaying ? 'Pause time-lapse' : 'Play time-lapse'}
                onClick={onTogglePlaying}
            >
                {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
            </IconButton>
            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                    <Typography variant="caption" noWrap>{timeLabel}</Typography>
                    <Typography variant="caption" noWrap>
                        {visibleCount.toLocaleString()} of {totalCount.toLocaleString()} events
                    </Typography>
                </Box>
                <Slider
                    size="small"
                    aria-label="Time-lapse position"
                    getAriaValueText={() => timeLabel}
                    min={0}
                    max={1}
                    step={0.005}
                    value={progress}
                    onChange={(_event, value) => onSeek(value as number)}
                    sx={{ display: 'block', paddingY: 1 }}
                />
            </Box>
        </Box>
    );
};
