import { GlobePoint } from '../types';
import { formatMagnitude } from './magnitude';

// The globe renders tooltips as HTML, so text from the feed has to be escaped
const escapeHtml = (text: string): string => text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const getPointTooltip = (point: object): string => {
    const { magnitude, place, time } = point as GlobePoint;
    return [
        `<strong>${formatMagnitude(magnitude)}</strong>`,
        escapeHtml(place ?? 'Unknown location'),
        escapeHtml(new Date(time).toLocaleString()),
    ].join('<br />');
};
