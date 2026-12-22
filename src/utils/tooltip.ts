import { GlobePoint } from '../types';

// The globe renders tooltips as HTML, so text from the feed has to be escaped
const escapeHtml = (text: string): string => text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const getPointTooltip = (point: object): string => {
    const { magnitude, place, time } = point as GlobePoint;
    const title = magnitude == null ? 'Unknown magnitude' : `M${magnitude.toFixed(1)}`;
    return [
        `<strong>${title}</strong>`,
        escapeHtml(place ?? 'Unknown location'),
        escapeHtml(new Date(time).toLocaleString()),
    ].join('<br />');
};
