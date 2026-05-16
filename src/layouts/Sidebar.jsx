import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard, Ticket, Building2, LayoutGrid,
    Calendar, Mic2, HelpCircle, Megaphone, Users,
    FileEdit, ImagePlay, Settings, ChevronLeft, Activity
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const NAV = [
    { label: 'Overview', icon: LayoutDashboard, to: '/' },
    { label: 'Bookings', icon: Ticket, to: '/bookings' },
    { label: 'Exhibitors', icon: Building2, to: '/exhibitors' },
    { label: 'Booths', icon: LayoutGrid, to: '/booths' },
    { label: 'Schedule', icon: Calendar, to: '/schedule' },
    { label: 'Speakers', icon: Mic2, to: '/speakers' },
    { label: 'FAQ', icon: HelpCircle, to: '/faq' },
    { label: 'Announcements', icon: Megaphone, to: '/announcements' },
    { label: 'Users', icon: Users, to: '/users' },
    { label: 'Content', icon: FileEdit, to: '/content' },
    { label: 'Media Center', icon: ImagePlay, to: '/media' },
    { label: 'Settings', icon: Settings, to: '/settings' },
];

const Sidebar = ({ open, onToggle }) => {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/login');
    };

    return (
        <aside className={`sidebar ${open ? 'sidebar-open' : 'sidebar-mini'}`}>
            {/* Logo */}
            <div className="sidebar-logo">
                <div className="logo-icon"><Activity size={20} /></div>
                {open && (
                    <div className="logo-text">
                        <span className="logo-main">EGYMEDICA</span>
                        <span className="logo-sub">Dashboard</span>
                    </div>
                )}
                <button className="sidebar-toggle" onClick={onToggle} title="Toggle sidebar">
                    <ChevronLeft size={16} className={open ? '' : 'rotate-180'} />
                </button>
            </div>

            {/* Nav */}
            <nav className="sidebar-nav">
                {NAV.map(({ label, icon: Icon, to }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/'}
                        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                        title={!open ? label : ''}
                    >
                        <Icon size={18} className="sidebar-icon" />
                        {open && <span>{label}</span>}
                    </NavLink>
                ))}
            </nav>

            {/* User */}
            <div className="sidebar-user">
                <div className="avatar">
                    {(profile?.full_name || profile?.email || 'A')[0].toUpperCase()}
                </div>
                {open && (
                    <div className="user-info">
                        <p className="user-name">{profile?.full_name || profile?.email || 'Admin'}</p>
                        <p className="user-role">{profile?.role || 'admin'}</p>
                    </div>
                )}
                {open && (
                    <button className="btn btn-ghost btn-sm" onClick={handleSignOut}>Out</button>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
