import React, { useEffect, useState, useCallback } from 'react';
import { Plus, CheckCircle, XCircle } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { bookingsService } from '../services';
import '../components/ui/UI.css';

const COLS = [
    { key: 'full_name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'organization', label: 'Organization' },
    { key: 'pass_type', label: 'Pass', render: v => <Badge value={v} /> },
    { key: 'status', label: 'Status', render: v => <Badge value={v} /> },
    { key: 'created_at', label: 'Date', render: v => new Date(v).toLocaleDateString() },
];

const DEFAULT = { full_name: '', email: '', organization: '', pass_type: 'professional', status: 'pending', notes: '' };

const Bookings = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(DEFAULT);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [filter, setFilter] = useState('all');

    const load = useCallback(async () => {
        setLoading(true);
        const { data: rows } = await bookingsService.getAll({ order: { col: 'created_at', asc: false } });
        setData(rows || []);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const openCreate = () => { setEditing(null); setForm(DEFAULT); setModal(true); };
    const openEdit = (row) => { setEditing(row.id); setForm({ ...row }); setModal(true); };

    const handleDelete = async (row) => {
        await bookingsService.delete(row.id);
        load();
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        if (editing) await bookingsService.update(editing, form);
        else await bookingsService.create(form);
        setSaving(false);
        setModal(false);
        load();
    };

    const updateStatus = async (row, status) => {
        await bookingsService.update(row.id, { status });
        load();
    };

    const displayed = filter === 'all' ? data : data.filter(d => d.status === filter);

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Bookings</h1>
                    <p className="page-subtitle">{data.length} total registrations</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> New Booking</button>
            </div>

            {/* Status filter tabs */}
            <div className="flex gap-2 mb-6" style={{ flexWrap: 'wrap' }}>
                {['all', 'pending', 'approved', 'rejected', 'cancelled'].map(s => (
                    <button
                        key={s}
                        className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setFilter(s)}
                    >
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                        {s === 'all' ? ` (${data.length})` : ` (${data.filter(d => d.status === s).length})`}
                    </button>
                ))}
            </div>

            <div className="card" style={{ padding: 0 }}>
                <DataTable
                    columns={[
                        ...COLS,
                        {
                            key: 'id', label: 'Quick Action', sortable: false,
                            render: (_, row) => (
                                <div className="flex gap-2">
                                    {row.status !== 'approved' && (
                                        <button className="btn btn-sm" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--green)', border: '1px solid rgba(34,197,94,0.2)' }} onClick={() => updateStatus(row, 'approved')}>
                                            <CheckCircle size={13} /> Approve
                                        </button>
                                    )}
                                    {row.status !== 'rejected' && (
                                        <button className="btn btn-danger btn-sm" onClick={() => updateStatus(row, 'rejected')}>
                                            <XCircle size={13} /> Reject
                                        </button>
                                    )}
                                </div>
                            )
                        }
                    ]}
                    data={displayed}
                    loading={loading}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    searchable
                    searchKeys={['full_name', 'email', 'organization']}
                />
            </div>

            <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Booking' : 'New Booking'}
                footer={<>
                    <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                </>}>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Full Name</label>
                            <input className="input" required value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="label">Email</label>
                            <input className="input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Organization</label>
                            <input className="input" value={form.organization || ''} onChange={e => setForm({ ...form, organization: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="label">Pass Type</label>
                            <select className="input" value={form.pass_type} onChange={e => setForm({ ...form, pass_type: e.target.value })}>
                                <option value="visitor">Visitor</option>
                                <option value="professional">Professional</option>
                                <option value="vip">VIP</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="label">Status</label>
                        <select className="input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="label">Notes</label>
                        <textarea className="input" rows={3} value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })} />
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Bookings;
