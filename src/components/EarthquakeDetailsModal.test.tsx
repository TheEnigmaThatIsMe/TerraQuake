import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeEarthquake } from '../test/fixtures';
import { EarthquakeFeature } from '../types';
import { EarthquakeDetailsModal } from './EarthquakeDetailsModal';

const renderDetails = (properties: Partial<EarthquakeFeature['properties']>) => render(
    <EarthquakeDetailsModal selectedEarthquake={makeEarthquake('a', properties)} modalIsOpen closeModal={vi.fn()} />,
);

describe('EarthquakeDetailsModal', () => {
    it('shows zero values but hides missing ones', () => {
        renderDetails({ mag: 0, felt: undefined, alert: undefined });
        expect(screen.getByText(/^Magnitude:/).nextSibling).toHaveTextContent('0');
        expect(screen.queryByText(/^Felt Reports:/)).not.toBeInTheDocument();
        expect(screen.queryByText(/^Alert Level:/)).not.toBeInTheDocument();
    });

    it('shows coordinates as latitude, then longitude', () => {
        renderDetails({});
        expect(screen.getByText('19.4, -155.3')).toBeInTheDocument();
    });

    it('mentions tsunamis only for flagged events', () => {
        const { unmount } = renderDetails({ tsunami: 0 });
        expect(screen.queryByText(/^Tsunami:/)).not.toBeInTheDocument();
        unmount();
        renderDetails({ tsunami: 1 });
        expect(screen.getByText(/^Tsunami:/)).toBeInTheDocument();
    });

    it('links to USGS only over https', () => {
        const { unmount } = renderDetails({ url: 'javascript:alert(1)' });
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
        unmount();
        renderDetails({ url: 'https://earthquake.usgs.gov/a' });
        expect(screen.getByRole('link', { name: 'View on USGS' })).toHaveAttribute('href', 'https://earthquake.usgs.gov/a');
    });
});
