import React, { useEffect, useState } from 'react';
import { settingsService } from '../services';

const SETTING_GROUPS = [
    { label: 'Event Details', keys: ['event_name', 'event_start_date', 'event_end_date', 'event_location'] },
    { label: 'Booking Settings', keys: ['booking_enabled', 'booking_start_date', 'booking_end_date'] },
    { label: 'Contact & Social', keys: ['contact_email', 'instagram', 'twitter'] },
];

const Settings = () => {
    const [values, setValues] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        settingsService.getAll().then(({ data }) => {
            const map = {};
            (data || []).forEach(s => { map[s.key] = s.value; });
            setValues(map);
            setLoading(false);
        });
    }, []);

    const handleSave = async () => {
        setSaving(true);
        await Promise.all(
            Object.entries(values).map(([key, value]) => settingsService.upsert(key, value))
        );
        setSaving(false);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const isDateKey = (k) => k.includes('date');
    const isBoolKey = (k) => k === 'booking_enabled';

    if (loading) return (
        <div>
            <div className="page-title-row"><h1 className="page-title">Settings</h1></div>
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 160, marginBottom: 16 }} />)}
        </div>
    );

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Settings</h1>
                    <p className="page-subtitle">Platform-wide configuration &amp; scheduling</p>
                </div>
                <div className="flex items-center gap-3">
                    {saved && <span style={{ color: 'var(--green)', fontSize: '0.875rem', fontWeight: 600 }}>✓ Saved</span>}
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                        {saving ? 'Saving…' : 'Save All Settings'}
                    </button>
                </div>
            </div>

            {SETTING_GROUPS.map(group => (
                <div key={group.label} className="card mb-6">
                    <p className="section-title mb-4">{group.label}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
                        {group.keys.map(key => (
                            <div key={key} className="form-group">
                                <label className="label">{key.replace(/_/g, ' ')}</label>
                                {isBoolKey(key) ? (
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginTop: 4, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                        <input type="checkbox" checked={values[key] === 'true'}
                                            onChange={e => setValues(v => ({ ...v, [key]: e.target.checked ? 'true' : 'false' }))} />
                                        {values[key] === 'true' ? 'Enabled' : 'Disabled'}
                                    </label>
                                ) : isDateKey(key) ? (
                                    <input className="input" type="date" value={values[key] || ''} onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))} />
                                ) : (
                                    <input className="input" value={values[key] || ''} onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))} />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Settings;
