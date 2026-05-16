import React, { useEffect, useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import { speakersService } from '../services';

const COLS = [
    { key: 'name', label: 'Name' },
    { key: 'title', label: 'Title' },
    { key: 'organization', label: 'Organization' },
    { key: 'bio', label: 'Bio', render: v => v ? <span style={{ maxWidth: 200, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span> : '—' },
];

const DEFAULT = { name: '', title: '', organization: '', bio: '' };

const Speakers = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(DEFAULT);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        const { data: rows } = await speakersService.getAll({ order: { col: 'name', asc: true } });
        setData(rows || []);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const openCreate = () => { setEditing(null); setForm(DEFAULT); setModal(true); };
    const openEdit = (row) => { setEditing(row.id); setForm({ ...row }); setModal(true); };
    const handleDelete = async (row) => {
        await speakersService.delete(row.id);
        load();
    };
    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        if (editing) await speakersService.update(editing, form);
        else await speakersService.create(form);
        setSaving(false);
        setModal(false);
        load();
    };

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Speakers</h1>
                    <p className="page-subtitle">{data.length} speakers</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Speaker</button>
            </div>
            <div className="card" style={{ padding: 0 }}>
                <DataTable columns={COLS} data={data} loading={loading} onEdit={openEdit} onDelete={handleDelete}
                    searchable searchKeys={['name', 'title', 'organization']} />
            </div>
            <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Speaker' : 'Add Speaker'}
                footer={<>
                    <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                </>}>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                    <div className="form-group">
                        <label className="label">Full Name</label>
                        <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Title / Role</label>
                            <input className="input" placeholder="Chief Medical Officer" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="label">Organization</label>
                            <input className="input" value={form.organization || ''} onChange={e => setForm({ ...form, organization: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="label">Biography</label>
                        <textarea className="input" rows={4} value={form.bio || ''} onChange={e => setForm({ ...form, bio: e.target.value })} />
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Speakers;
