import React from 'react';

const StatCard = ({ label, value, icon: Icon, trend, color = 'cyan', loading }) => {
    if (loading) return (
        <div className="card">
            <div className="skeleton" style={{ height: 16, width: '60%', marginBottom: 12 }} />
            <div className="skeleton" style={{ height: 36, width: '40%' }} />
        </div>
    );

    const colorVars = {
        cyan: 'var(--cyan)',
        green: 'var(--green)',
        yellow: 'var(--yellow)',
        red: 'var(--red)',
        purple: 'var(--purple)',
        blue: 'var(--blue)',
    };

    const c = colorVars[color] || colorVars.cyan;

    return (
        <div className="card stat-card">
            <div className="flex justify-between items-center mb-4">
                <p className="stat-label text-secondary">{label}</p>
                {Icon && (
                    <div className="stat-icon" style={{ background: `${c}18`, color: c }}>
                        <Icon size={18} />
                    </div>
                )}
            </div>
            <p className="stat-value font-heading" style={{ color: c }}>{value ?? '—'}</p>
            {trend && <p className="stat-trend text-secondary">{trend}</p>}
        </div>
    );
};

export default StatCard;
