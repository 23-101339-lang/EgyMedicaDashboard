import React, { useEffect, useState, useRef } from 'react';
import { Upload, Trash2, Image } from 'lucide-react';
import { galleryService } from '../services';
import { uploadsService } from '../services/uploads';

const MediaCenter = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const fileRef = useRef();

    const load = async () => {
        setLoading(true);
        const { data } = await galleryService.getAll({ order: { col: 'created_at', asc: false } });
        setItems(data || []);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const handleUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        setUploading(true);
        for (const file of files) {
            const path = `gallery/${Date.now()}_${file.name}`;
            try {
                const url = await uploadsService.upload('media', path, file);
                await galleryService.create({ url, title: file.name, alt: file.name });
            } catch (err) {
                console.error('Upload error:', err);
            }
        }
        setUploading(false);
        load();
    };

    const handleDelete = async (item) => {
        await galleryService.delete(item.id);
        load();
    };

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Media Center</h1>
                    <p className="page-subtitle">{items.length} uploaded files</p>
                </div>
                <button className="btn btn-primary" onClick={() => fileRef.current?.click()} disabled={uploading}>
                    <Upload size={16} /> {uploading ? 'Uploading…' : 'Upload Files'}
                </button>
                <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handleUpload} />
            </div>

            {/* Drop zone */}
            <div
                onClick={() => fileRef.current?.click()}
                style={{
                    border: '2px dashed var(--border-accent)',
                    borderRadius: 'var(--radius)',
                    padding: '2.5rem',
                    textAlign: 'center',
                    marginBottom: '2rem',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,220,220,0.03)'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
            >
                <Upload size={32} style={{ marginBottom: '0.75rem', color: 'var(--cyan)' }} />
                <p style={{ fontSize: '0.875rem' }}>Click to upload or drag & drop images here</p>
            </div>

            {/* Gallery grid */}
            {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                    {[...Array(8)].map((_, i) => <div key={i} className="skeleton" style={{ aspectRatio: '1', borderRadius: 'var(--radius)' }} />)}
                </div>
            ) : items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    <Image size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                    <p>No media uploaded yet.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                    {items.map(item => (
                        <div key={item.id} style={{ position: 'relative', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--border)', aspectRatio: '1' }}
                            onMouseEnter={e => e.currentTarget.querySelector('.media-overlay').style.opacity = '1'}
                            onMouseLeave={e => e.currentTarget.querySelector('.media-overlay').style.opacity = '0'}>
                            <img src={item.url} alt={item.alt || item.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                            <div className="media-overlay" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', opacity: 0, transition: 'opacity 0.2s' }}>
                                <p style={{ color: '#fff', fontSize: '0.75rem', padding: '0 0.5rem', textAlign: 'center', wordBreak: 'break-all' }}>{item.title}</p>
                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item)}><Trash2 size={13} /> Delete</button>
                                <button className="btn btn-ghost btn-sm" onClick={() => navigator.clipboard.writeText(item.url)}>Copy URL</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MediaCenter;
