import React, { useEffect, useState, useCallback } from 'react';
import DataTable from '../components/ui/DataTable';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { usersService } from '../services';
import { supabase } from '../services/supabase';

const COLS = [
    { key: 'email', label: 'Email' },
    { key: 'full_name', label: 'Name', render: v => v || '—' },
    { key: 'role', label: 'Role', render: v => <Badge value={v} /> },
    { key: 'created_at', label: 'Joined', render: v => new Date(v).toLocaleDateString() },
];

const Users = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [selected, setSelected] = useState(null);
    const [role, setRole] = useState('');
    const [saving, setSaving] = useState(false);
    const [createModal, setCreateModal] = useState(false);
    const [newUser, setNewUser] = useState({ email: '', password: '', full_name: '', role: 'editor' });
    const [creating, setCreating] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        const { data: rows } = await usersService.getAll({ order: { col: 'created_at', asc: false } });
        setData(rows || []);
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const openEdit = (row) => { setSelected(row); setRole(row.role); setModal(true); };
    const handleSaveRole = async () => {
        setSaving(true);
        await usersService.update(selected.id, { role });
        setSaving(false);
        setModal(false);
        load();
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            const { data: authData, error } = await supabase.auth.admin.createUser({
                email: newUser.email,
                password: newUser.password,
                email_confirm: true,
            });
            if (error) throw error;
            await usersService.create({ id: authData.user.id, email: newUser.email, full_name: newUser.full_name, role: newUser.role });
            setCreateModal(false);
            setNewUser({ email: '', password: '', full_name: '', role: 'editor' });
            load();
        } catch (err) {
            alert(err.message);
        }
        setCreating(false);
    };

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Users</h1>
                    <p className="page-subtitle">{data.length} platform users</p>
                </div>
                <button className="btn btn-primary" onClick={() => setCreateModal(true)}>+ Invite User</button>
            </div>

            <div className="card" style={{ padding: 0 }}>
                <DataTable columns={COLS} data={data} loading={loading} onEdit={openEdit}
                    searchable searchKeys={['email', 'full_name']} />
            </div>

            {/* Edit Role Modal */}
            <Modal open={modal} onClose={() => setModal(false)} title="Change User Role"
                footer={<>
                    <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleSaveRole} disabled={saving}>{saving ? 'Saving...' : 'Update Role'}</button>
                </>}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                    Changing role for: <strong style={{ color: 'var(--text-primary)' }}>{selected?.email}</strong>
                </p>
                <div className="form-group">
                    <label className="label">Role</label>
                    <select className="input" value={role} onChange={e => setRole(e.target.value)}>
                        <option value="admin">Admin</option>
                        <option value="editor">Editor</option>
                        <option value="user">User</option>
                    </select>
                </div>
            </Modal>

            {/* Create User Modal */}
            <Modal open={createModal} onClose={() => setCreateModal(false)} title="Invite New User"
                footer={<>
                    <button className="btn btn-ghost" onClick={() => setCreateModal(false)}>Cancel</button>
                    <button className="btn btn-primary" onClick={handleCreateUser} disabled={creating}>{creating ? 'Creating...' : 'Create User'}</button>
                </>}>
                <form onSubmit={handleCreateUser} className="flex flex-col gap-4">
                    <div className="form-group"><label className="label">Full Name</label>
                        <input className="input" value={newUser.full_name} onChange={e => setNewUser({ ...newUser, full_name: e.target.value })} /></div>
                    <div className="form-group"><label className="label">Email</label>
                        <input className="input" type="email" required value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} /></div>
                    <div className="form-group"><label className="label">Password</label>
                        <input className="input" type="password" required minLength={6} value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} /></div>
                    <div className="form-group"><label className="label">Role</label>
                        <select className="input" value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                            <option value="admin">Admin</option>
                            <option value="editor">Editor</option>
                            <option value="user">User</option>
                        </select></div>
                </form>
            </Modal>
        </div>
    );
};

export default Users;
