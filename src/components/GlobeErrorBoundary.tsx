import React from 'react';
import { Alert, Box, Button } from '@mui/material';

type GlobeErrorBoundaryState = {
    hasError: boolean;
};

// Keeps the rest of the page working if the globe's code fails to load, for example on a dropped connection
export class GlobeErrorBoundary extends React.Component<React.PropsWithChildren, GlobeErrorBoundaryState> {
    state: GlobeErrorBoundaryState = { hasError: false };

    static getDerivedStateFromError(): GlobeErrorBoundaryState {
        return { hasError: true };
    }

    render() {
        if (!this.state.hasError) return this.props.children;

        return (
            <Box sx={{ flex: 1, minWidth: 0, padding: 2, backgroundColor: '#000' }}>
                <Alert
                    severity="error"
                    action={<Button color="inherit" size="small" onClick={() => window.location.reload()}>Reload</Button>}
                >
                    Couldn't show the globe.
                </Alert>
            </Box>
        );
    }
}
