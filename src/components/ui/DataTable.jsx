import React, { useState } from 'react';
import { ChevronUp, ChevronDown, Search, Trash2, AlertTriangle } from 'lucide-react';
import Modal from './Modal';

const ROWS_PER_PAGE = 10;

const DataTable = ({
    columns,
    data = [],
    loading,
    onEdit,
    onDelete,
    searchable = true,
    searchKeys = [],
    emptyMessage = 'No records found.',
}) => {
    const [sort, setSort] = useState({ key: null, asc: true });
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [confirmRow, setConfirmRow] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Search
    const filtered = searchable && search
        ? data.filter(row =>
            searchKeys.some(k => String(row[k] ?? '').toLowerCase().includes(search.toLowerCase()))
        )
        : data;

    // Sort
    const sorted = sort.key
        ? [...filtered].sort((a, b) => {
            const va = a[sort.key] ?? '';
            const vb = b[sort.key] ?? '';
            return sort.asc
                ? String(va).localeCompare(String(vb))
                : String(vb).localeCompare(String(va));
        })
        : filtered;

    // Paginate
    const total = sorted.length;
    const pages = Math.max(1, Math.ceil(total / ROWS_PER_PAGE));
    const rows = sorted.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);

    const toggleSort = (key) => {
        if (!key) return;
        setSort(s => ({ key, asc: s.key === key ? !s.asc : true }));
    };

    const handleDeleteClick = (e, row) => {
        e.stopPropagation();
        setConfirmRow(row);
    };

    const handleConfirmDelete = async () => {
        if (!confirmRow) return;
        setDeleting(true);
        try {
            await onDelete(confirmRow);
        } finally {
            setDeleting(false);
            setConfirmRow(null);
        }
    };

    // Get a display name for the record being deleted
    const recordLabel = confirmRow
        ? (confirmRow.name ?? confirmRow.title ?? confirmRow.full_name ?? confirmRow.question ?? confirmRow.email ?? `#${confirmRow.id}`)
        : '';

    return (
        <div>
            {searchable && (
                <div className="table-search-bar">
                    <Search size={14} className="text-secondary" />
                    <input
                        className="input"
                        style={{ border: 'none', background: 'transparent', padding: '0.4rem 0' }}
                        placeholder="Search..."
                        value={search}
                        onChange={e => { setSearch(e.target.value); setPage(1); }}
                    />
                </div>
            )}

            <div className="table-wrapper">
                {loading ? (
                    <div style={{ padding: '2rem' }}>
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="skeleton" style={{ height: 44, marginBottom: 8 }} />
                        ))}
                    </div>
                ) : total === 0 ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                        {emptyMessage}
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                {columns.map(col => (
                                    <th
                                        key={col.key}
                                        onClick={() => col.sortable !== false && toggleSort(col.key)}
                                        style={{ cursor: col.sortable !== false ? 'pointer' : 'default', userSelect: 'none' }}
                                    >
                                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                                            {col.label}
                                            {sort.key === col.key && (
                                                sort.asc ? <ChevronUp size={12} /> : <ChevronDown size={12} />
                                            )}
                                        </span>
                                    </th>
                                ))}
                                {(onEdit || onDelete) && <th style={{ width: 110 }}>Actions</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, i) => (
                                <tr key={row.id ?? i}>
                                    {columns.map(col => (
                                        <td key={col.key}>
                                            {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                                        </td>
                                    ))}
                                    {(onEdit || onDelete) && (
                                        <td>
                                            <div className="flex gap-2">
                                                {onEdit && (
                                                    <button
                                                        className="btn btn-ghost btn-sm"
                                                        onClick={(e) => { e.stopPropagation(); onEdit(row); }}
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                                {onDelete && (
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={(e) => handleDeleteClick(e, row)}
                                                    >
                                                        Del
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pagination */}
            {total > ROWS_PER_PAGE && (
                <div className="table-pagination">
                    <span className="text-secondary" style={{ fontSize: '0.8rem' }}>
                        {(page - 1) * ROWS_PER_PAGE + 1}–{Math.min(page * ROWS_PER_PAGE, total)} of {total}
                    </span>
                    <div className="flex gap-2">
                        <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
                        <button className="btn btn-ghost btn-sm" disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next</button>
                    </div>
                </div>
            )}

            {/* Built-in Delete Confirmation Modal */}
            <Modal
                open={!!confirmRow}
                onClose={() => !deleting && setConfirmRow(null)}
                title="Confirm Delete"
                size="sm"
                footer={
                    <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                        <button
                            className="btn btn-ghost"
                            onClick={() => setConfirmRow(null)}
                            disabled={deleting}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-danger"
                            onClick={handleConfirmDelete}
                            disabled={deleting}
                        >
                            {deleting ? 'Deleting…' : 'Delete'}
                        </button>
                    </div>
                }
            >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '0.5rem 0' }}>
                    <div style={{
                        width: 56, height: 56, borderRadius: '50%',
                        background: 'rgba(239,68,68,0.12)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <Trash2 size={24} color="var(--danger)" />
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <p style={{ fontWeight: 600, marginBottom: 4 }}>Delete this record?</p>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            <strong style={{ color: 'var(--text)' }}>{recordLabel}</strong> will be permanently removed. This action cannot be undone.
                        </p>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default DataTable;
