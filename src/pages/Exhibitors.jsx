import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Star } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { exhibitorsService } from '../services';

const COLS = [
    { key: 'name', label: 'Company' },
    { key: 'category', label: 'Category', render: v => <Badge value={v || 'general'} /> },
    { key: 'featured', label: 'Featured', render: v => <Badge value={v ? 'active' : 'inactive'} label={v ? 'Yes' : 'No'} /> },
    { key: 'website', label: 'Website', render: v => v ? <a href={v} target="_blank" rel="noreferrer" style={{ color: 'var(--cyan)', fontSize: '0.8rem' }}>Visit ↗</a> : '—' },
];

const DEFAULT = { name: '', description: '', category: '', website: '', featured: false };

const Exhibitors = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(DEFAULT);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        const { data: rows } = await exhibitorsService.getAll({ order: { col: 'name', asc: true } });
        setData(rows || []);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const openCreate = () => { setEditing(null); setForm(DEFAULT); setModal(true); };
    const openEdit = (row) => { setEditing(row.id); setForm({ ...row }); setModal(true); };
    const handleDelete = async (row) => {
        await exhibitorsService.delete(row.id);
        load();
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        if (editing) await exhibitorsService.update(editing, form);
        else await exhibitorsService.create(form);
        setSaving(false);
        setModal(false);
        load();
    };

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Exhibitors</h1>
                    <p className="page-subtitle">{data.length} companies registered</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Exhibitor</button>
            </div>

            <div className="card" style={{ padding: 0 }}>
                <DataTable columns={COLS} data={data} loading={loading} onEdit={openEdit} onDelete={handleDelete}
                    searchable searchKeys={['name', 'category', 'description']} />
            </div>

            <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Exhibitor' : 'Add Exhibitor'}
                footer={<>
                    <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                </>}>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                    <div className="form-group">
                        <label className="label">Company Name</label>
                        <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Category</label>
                            <select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                                <option value="">Select…</option>
                                <option value="ai">AI Diagnostics</option>
                                <option value="robotics">Surgical Robotics</option>
                                <option value="biotech">Biotech</option>
                                <option value="imaging">Medical Imaging</option>
                                <option value="pharma">Pharmaceuticals</option>
                                <option value="cybersecurity">Cybersecurity</option>
                                <option value="genomics">Genomics</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="label">Website URL</label>
                            <input className="input" type="url" placeholder="https://…" value={form.website || ''} onChange={e => setForm({ ...form, website: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="label">Description</label>
                        <textarea className="input" rows={3} value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        <input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} />
                        <Star size={14} /> Feature this exhibitor on website
                    </label>
                </form>
            </Modal>
        </div>
    );
};

export default Exhibitors;
