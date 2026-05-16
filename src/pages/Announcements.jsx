import React, { useEffect, useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { announcementsService } from '../services';

const COLS = [
    { key: 'title', label: 'Title' },
    { key: 'active', label: 'Status', render: v => <Badge value={v ? 'active' : 'inactive'} /> },
    { key: 'show_from', label: 'From', render: v => v ? new Date(v).toLocaleDateString() : 'Immediately' },
    { key: 'show_until', label: 'Until', render: v => v ? new Date(v).toLocaleDateString() : 'Until removed' },
];

const DEFAULT = { title: '', body: '', active: true, show_from: '', show_until: '' };

const Announcements = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(DEFAULT);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        const { data: rows } = await announcementsService.getAll({ order: { col: 'created_at', asc: false } });
        setData(rows || []);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const toggleActive = async (row) => {
        await announcementsService.update(row.id, { active: !row.active });
        load();
    };

    const openCreate = () => { setEditing(null); setForm(DEFAULT); setModal(true); };
    const openEdit = (row) => { setEditing(row.id); setForm({ ...row, show_from: row.show_from?.slice(0, 16) || '', show_until: row.show_until?.slice(0, 16) || '' }); setModal(true); };
    const handleDelete = async (row) => {
        await announcementsService.delete(row.id);
        load();
    };
    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        const payload = { ...form, show_from: form.show_from || null, show_until: form.show_until || null };
        if (editing) await announcementsService.update(editing, payload);
        else await announcementsService.create(payload);
        setSaving(false);
        setModal(false);
        load();
    };

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Announcements</h1>
                    <p className="page-subtitle">Manage pop-up announcements shown on the website</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> New Announcement</button>
            </div>

            <div className="card" style={{ padding: 0 }}>
                <DataTable
                    columns={[...COLS, {
                        key: 'active', label: 'Toggle', sortable: false,
                        render: (_, row) => (
                            <button className={`btn btn-sm ${row.active ? 'btn-danger' : 'btn-secondary'}`} onClick={() => toggleActive(row)}>
                                {row.active ? 'Deactivate' : 'Activate'}
                            </button>
                        )
                    }]}
                    data={data} loading={loading} onEdit={openEdit} onDelete={handleDelete}
                    searchable searchKeys={['title', 'body']} />
            </div>

            <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Announcement' : 'New Announcement'} size="lg"
                footer={<>
                    <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                </>}>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                    <div className="form-group">
                        <label className="label">Title</label>
                        <input className="input" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="label">Message Body</label>
                        <textarea className="input" rows={4} required value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Show From (optional)</label>
                            <input className="input" type="datetime-local" value={form.show_from} onChange={e => setForm({ ...form, show_from: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="label">Show Until (optional)</label>
                            <input className="input" type="datetime-local" value={form.show_until} onChange={e => setForm({ ...form, show_until: e.target.value })} />
                        </div>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} />
                        Active (visible on website)
                    </label>
                </form>
            </Modal>
        </div>
    );
};

export default Announcements;
