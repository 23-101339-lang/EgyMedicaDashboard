import React from 'react';
import { Link } from 'react-router-dom';

export const Unauthorized = () => (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', textAlign: 'center', padding: '2rem' }}>
        <p style={{ fontSize: '5rem', fontFamily: 'var(--font-heading)', fontWeight: 900, color: 'var(--red)', lineHeight: 1, marginBottom: '1rem' }}>403</p>
        <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Access Denied</p>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>You don't have permission to view this page.</p>
        <Link to="/" className="btn btn-primary">Go to Dashboard</Link>
    </div>
);

export const NotFound = () => (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', textAlign: 'center', padding: '2rem' }}>
        <p style={{ fontSize: '8rem', fontFamily: 'var(--font-heading)', fontWeight: 900, lineHeight: 1, color: 'transparent', WebkitTextStroke: '2px rgba(255,255,255,0.1)', marginBottom: '1rem' }}>404</p>
        <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Page Not Found</p>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-primary">Return to Dashboard</Link>
    </div>
);
