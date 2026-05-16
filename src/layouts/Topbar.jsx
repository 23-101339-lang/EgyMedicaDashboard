import React, { useState, useEffect } from 'react';
import { Bell, Search, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationsService } from '../services';
import './Topbar.css';

const Topbar = ({ onMenuToggle }) => {
    const { profile } = useAuth();
    const [unread, setUnread] = useState(0);

    useEffect(() => {
        if (profile?.id) {
            notificationsService.getAll({ filters: [['user_id', 'eq', profile.id], ['read', 'eq', false]] })
                .then(({ data }) => setUnread(data?.length || 0));
        }
    }, [profile?.id]);

    return (
        <header className="topbar">
            <div className="topbar-left">
                <button className="btn btn-ghost btn-icon mobile-menu-btn" onClick={onMenuToggle}>
                    <Menu size={18} />
                </button>
                <div className="search-box">
                    <Search size={15} className="search-icon" />
                    <input placeholder="Search anything..." className="search-input" />
                </div>
            </div>
            <div className="topbar-right">
                <div className="notif-btn">
                    <Bell size={18} />
                    {unread > 0 && <span className="notif-badge">{unread}</span>}
                </div>
                <div className="topbar-avatar">
                    <div className="avatar">
                        {(profile?.full_name || profile?.email || 'A')[0].toUpperCase()}
                    </div>
                    <div className="topbar-user-info">
                        <p className="topbar-name">{profile?.full_name || 'Admin'}</p>
                        <p className="topbar-role">{profile?.role || 'admin'}</p>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Topbar;
