import React from 'react';

const statusMap = {
    pending: 'badge-yellow',
    approved: 'badge-green',
    rejected: 'badge-red',
    cancelled: 'badge-muted',
    active: 'badge-green',
    inactive: 'badge-muted',
    available: 'badge-cyan',
    reserved: 'badge-yellow',
    occupied: 'badge-red',
    admin: 'badge-purple',
    editor: 'badge-cyan',
    user: 'badge-muted',
    keynote: 'badge-cyan',
    workshop: 'badge-purple',
    demo: 'badge-green',
    panel: 'badge-yellow',
    networking: 'badge-muted',
    small: 'badge-muted',
    medium: 'badge-cyan',
    large: 'badge-purple',
    premium: 'badge-yellow',
    visitor: 'badge-muted',
    professional: 'badge-cyan',
    vip: 'badge-yellow',
};

const Badge = ({ value, label }) => {
    const cls = statusMap[value?.toLowerCase()] || 'badge-muted';
    return <span className={`badge ${cls}`}>{label || value}</span>;
};

export default Badge;
