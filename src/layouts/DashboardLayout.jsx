import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import './DashboardLayout.css';

const DashboardLayout = () => {
    // Default sidebar to open on desktop, closed on mobile
    const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 768);
    const location = useLocation();

    // Automatically close sidebar when navigation occurs (on mobile viewports)
    useEffect(() => {
        if (window.innerWidth <= 768) {
            setSidebarOpen(false);
        }
    }, [location]);

    // Handle resizing so transitioning back to desktop opens the sidebar
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 768) {
                setSidebarOpen(true);
            } else {
                setSidebarOpen(false);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <div className={`dashboard-shell ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
            <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
            
            {/* Dark background overlay behind the sidebar on mobile */}
            {sidebarOpen && (
                <div 
                    className="sidebar-backdrop" 
                    onClick={() => setSidebarOpen(false)} 
                />
            )}

            <div className="main-area">
                <Topbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
                <main className="page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
