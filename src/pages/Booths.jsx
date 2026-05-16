import React, { useEffect, useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { boothsService } from '../services';

const COLS = [
    { key: 'number', label: 'Booth #' },
    { key: 'hall', label: 'Hall' },
    { key: 'size', label: 'Size', render: v => <Badge value={v} /> },
    { key: 'status', label: 'Status', render: v => <Badge value={v} /> },
];

const DEFAULT = { number: '', hall: '', size: 'medium', status: 'available' };

const Booths = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(DEFAULT);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        const { data: rows } = await boothsService.getAll({ order: { col: 'hall', asc: true } });
        setData(rows || []);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const openCreate = () => { setEditing(null); setForm(DEFAULT); setModal(true); };
    const openEdit = (row) => { setEditing(row.id); setForm({ ...row }); setModal(true); };
    const handleDelete = async (row) => {
        await boothsService.delete(row.id);
        load();
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        if (editing) await boothsService.update(editing, form);
        else await boothsService.create(form);
        setSaving(false);
        setModal(false);
        load();
    };

    // Summary counts
    const countBy = (key) => Object.fromEntries(
        ['available', 'reserved', 'occupied'].map(s => [s, data.filter(d => d[key] === s).length])
    );
    const statusCount = countBy('status');

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Booths</h1>
                    <p className="page-subtitle">{data.length} total booths</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Booth</button>
            </div>

            {/* Status summary */}
            <div className="flex gap-4 mb-6">
                {Object.entries(statusCount).map(([s, n]) => (
                    <div key={s} className="card" style={{ padding: '1rem 1.5rem', flex: 1 }}>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s}</p>
                        <p style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', fontWeight: 800, color: s === 'available' ? 'var(--green)' : s === 'occupied' ? 'var(--red)' : 'var(--yellow)' }}>{n}</p>
                    </div>
                ))}
            </div>

            <div className="card" style={{ padding: 0 }}>
                <DataTable columns={COLS} data={data} loading={loading} onEdit={openEdit} onDelete={handleDelete}
                    searchable searchKeys={['number', 'hall']} />
            </div>

            <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Booth' : 'Add Booth'}
                footer={<>
                    <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                </>}>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Booth Number</label>
                            <input className="input" required placeholder="A-101" value={form.number} onChange={e => setForm({ ...form, number: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="label">Hall</label>
                            <input className="input" required placeholder="Hall A" value={form.hall} onChange={e => setForm({ ...form, hall: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Size</label>
                            <select className="input" value={form.size} onChange={e => setForm({ ...form, size: e.target.value })}>
                                <option value="small">Small</option>
                                <option value="medium">Medium</option>
                                <option value="large">Large</option>
                                <option value="premium">Premium</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="label">Status</label>
                            <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                                <option value="available">Available</option>
                                <option value="reserved">Reserved</option>
                                <option value="occupied">Occupied</option>
                            </select>
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Booths;
