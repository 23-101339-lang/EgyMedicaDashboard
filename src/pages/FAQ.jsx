import React, { useEffect, useState, useCallback } from 'react';
import { Plus, GripVertical } from 'lucide-react';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { faqService } from '../services';

const DEFAULT = { question: '', answer: '', order_index: 0, active: true };

const FAQ = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState(DEFAULT);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        const { data: rows } = await faqService.getAll({ order: { col: 'order_index', asc: true } });
        setData(rows || []);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const toggleActive = async (row) => {
        await faqService.update(row.id, { active: !row.active });
        load();
    };

    const openCreate = () => { setEditing(null); setForm({ ...DEFAULT, order_index: data.length }); setModal(true); };
    const openEdit = (row) => { setEditing(row.id); setForm({ ...row }); setModal(true); };
    const handleDelete = async (row) => {
        await faqService.delete(row.id);
        load();
    };
    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        if (editing) await faqService.update(editing, form);
        else await faqService.create(form);
        setSaving(false);
        setModal(false);
        load();
    };

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">FAQ</h1>
                    <p className="page-subtitle">{data.length} questions</p>
                </div>
                <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Question</button>
            </div>

            <div className="card" style={{ padding: 0 }}>
                {loading ? (
                    <div style={{ padding: '2rem' }}>
                        {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 64, marginBottom: 8 }} />)}
                    </div>
                ) : data.length === 0 ? (
                    <p style={{ padding: '2rem', color: 'var(--text-muted)', textAlign: 'center' }}>No FAQ entries yet.</p>
                ) : data.map(item => (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.25rem 1rem', borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                        onMouseLeave={e => e.currentTarget.style.background = ''}>
                        <GripVertical size={16} style={{ color: 'var(--text-muted)', marginTop: 2, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{item.question}</p>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.answer}</p>
                        </div>
                        <div className="flex items-center gap-2" style={{ flexShrink: 0 }}>
                            <Badge value={item.active ? 'active' : 'inactive'} />
                            <button className="btn btn-ghost btn-sm" onClick={() => toggleActive(item)}>
                                {item.active ? 'Deactivate' : 'Activate'}
                            </button>
                            <button className="btn btn-ghost btn-sm" onClick={() => openEdit(item)}>Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item)}>Del</button>
                        </div>
                    </div>
                ))}
            </div>

            <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit FAQ' : 'Add FAQ'} size="lg"
                footer={<>
                    <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
                </>}>
                <form onSubmit={handleSave} className="flex flex-col gap-4">
                    <div className="form-group">
                        <label className="label">Question</label>
                        <input className="input" required value={form.question} onChange={e => setForm({ ...form, question: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="label">Answer</label>
                        <textarea className="input" rows={5} required value={form.answer} onChange={e => setForm({ ...form, answer: e.target.value })} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="label">Order Index</label>
                            <input className="input" type="number" value={form.order_index} onChange={e => setForm({ ...form, order_index: parseInt(e.target.value) })} />
                        </div>
                        <div className="form-group" style={{ justifyContent: 'flex-end' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: 'auto' }}>
                                <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} />
                                Active / Visible
                            </label>
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default FAQ;
