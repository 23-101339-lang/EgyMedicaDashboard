import React, { useEffect, useState, useCallback } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { schedulesService, speakersService } from '../services';

const COLS = [
    { key: 'event_date', label: 'Date', render: v => new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) },
    { key: 'start_time', label: 'Time', render: (v, row) => `${v} → ${row.end_time || '—'}` },
    { key: 'title', label: 'Session' },
    { key: 'type', label: 'Type', render: v => <Badge value={v} /> },
    { key: 'location', label: 'Location' },
];

const DEFAULT = { title: '', description: '', event_date: '', start_time: '', end_time: '', location: '', type: 'keynote', speaker_id: '' };

const Schedule = () => {
    const [data, setData] = useState([]);
    const [speakers, setSpeakers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(DEFAULT);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [day, setDay] = useState('all');

    const load = useCallback(async () => {
        setLoading(true);
        const [{ data: s }, { data: sp }] = await Promise.all([
            schedulesService.getAll({ order: { col: 'event_date', asc: true } }),
            speakersService.getAll({ order: { col: 'name', asc: true } }),
        ]);
        setData(s || []);
        setSpeakers(sp || []);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const openCreate = () => { setEditing(null); setForm(DEFAULT); setModal(true); };
    const openEdit = (row) => { setEditing(row.id); setForm({ ...row }); setModal(true); };
    const handleDelete = async (row) => {
        await schedulesService.delete(row.id);
        load();
    };
    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        const payload = { ...form, speaker_id: form.speaker_id || null };
        if (editing) await schedulesService.update(editing, payload);
        else await schedulesService.create(payload);
        setSaving(false);
        setModal(false);
        load();
    };

    const days = [...new Set(data.map(d => d.event_date))].sort();
    const displayed = day === 'all' ? data : data.filter(d => d.event_date === day);

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Schedule</h1>
                    <p className="page-subtitle">{data.length} sessions planned</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Session</button>
            </div>

            <div className="flex gap-2 mb-6" style={{ flexWrap: 'wrap' }}>
                <button className={`btn btn-sm ${day === 'all' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setDay('all')}>All Days</button>
                {days.map(d => (
                    <button key={d} className={`btn btn-sm ${day === d ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setDay(d)}>
                        {new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </button>
                ))}
            </div>

            <div className="card" style={{ padding: 0 }}>
                <DataTable columns={COLS} data={displayed} loading={loading} onEdit={openEdit} onDelete={handleDelete}
                    searchable searchKeys={['title', 'location', 'type']} />
            </div>

            <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Session' : 'Add Session'} size="lg"
                footer={<>
                    <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                </>}>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                    <div className="form-group">
                        <label className="label">Session Title</label>
                        <input className="input" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Date</label>
                            <input className="input" type="date" required value={form.event_date} onChange={e => setForm({ ...form, event_date: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="label">Type</label>
                            <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                                <option value="keynote">Keynote</option>
                                <option value="workshop">Workshop</option>
                                <option value="demo">Demo</option>
                                <option value="panel">Panel</option>
                                <option value="networking">Networking</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Start Time</label>
                            <input className="input" type="time" required value={form.start_time} onChange={e => setForm({ ...form, start_time: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="label">End Time</label>
                            <input className="input" type="time" value={form.end_time || ''} onChange={e => setForm({ ...form, end_time: e.target.value })} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Location / Hall</label>
                            <input className="input" placeholder="Hall A5" value={form.location || ''} onChange={e => setForm({ ...form, location: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="label">Speaker</label>
                            <select className="input" value={form.speaker_id || ''} onChange={e => setForm({ ...form, speaker_id: e.target.value })}>
                                <option value="">No speaker</option>
                                {speakers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="label">Description</label>
                        <textarea className="input" rows={3} value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Schedule;
