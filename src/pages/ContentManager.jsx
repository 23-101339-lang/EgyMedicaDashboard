import React, { useEffect, useState } from 'react';
import { sectionsService } from '../services';

const ContentManager = () => {
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        setLoading(true);
        const { data } = await sectionsService.getAll({ order: { col: 'section_key', asc: true } });
        setSections(data || []);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const handleChange = (id, field, value) => {
        setSections(s => s.map(sec => sec.id === id ? { ...sec, [field]: value } : sec));
        setEditing(id);
    };

    const handleSave = async (section) => {
        setSaving(section.id);
        await sectionsService.update(section.id, {
            title: section.title,
            subtitle: section.subtitle,
            body: section.body,
            cta_text: section.cta_text,
            cta_link: section.cta_link,
            visible: section.visible,
            updated_at: new Date().toISOString(),
        });
        setSaving(null);
        setEditing(null);
    };

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Website Content</h1>
                    <p className="page-subtitle">Edit homepage sections displayed on the live website</p>
                </div>
            </div>

            {loading ? (
                [...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 200, marginBottom: 16 }} />)
            ) : sections.map(section => (
                <div key={section.id} className="card mb-6">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
                                Section Key
                            </p>
                            <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 700, color: 'var(--cyan)' }}>
                                {section.section_key}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                <input type="checkbox" checked={section.visible}
                                    onChange={e => handleChange(section.id, 'visible', e.target.checked)} />
                                Visible on website
                            </label>
                            <button
                                className="btn btn-primary btn-sm"
                                disabled={editing !== section.id || saving === section.id}
                                onClick={() => handleSave(section)}
                            >
                                {saving === section.id ? 'Saving…' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                    <div className="flex flex-col gap-4">
                        <div className="form-row">
                            <div className="form-group">
                                <label className="label">Title</label>
                                <input className="input" value={section.title || ''} onChange={e => handleChange(section.id, 'title', e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label className="label">Subtitle</label>
                                <input className="input" value={section.subtitle || ''} onChange={e => handleChange(section.id, 'subtitle', e.target.value)} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="label">Body Text</label>
                            <textarea className="input" rows={3} value={section.body || ''} onChange={e => handleChange(section.id, 'body', e.target.value)} />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="label">CTA Button Text</label>
                                <input className="input" placeholder="Register Now" value={section.cta_text || ''} onChange={e => handleChange(section.id, 'cta_text', e.target.value)} />
                            </div>
                            <div className="form-group">
                                <label className="label">CTA Link</label>
                                <input className="input" placeholder="/booking" value={section.cta_link || ''} onChange={e => handleChange(section.id, 'cta_link', e.target.value)} />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ContentManager;
