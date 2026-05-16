import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

import Login from './pages/Login';
import Overview from './pages/Overview';
import Bookings from './pages/Bookings';
import Exhibitors from './pages/Exhibitors';
import Booths from './pages/Booths';
import Schedule from './pages/Schedule';
import Speakers from './pages/Speakers';
import FAQ from './pages/FAQ';
import Announcements from './pages/Announcements';
import Users from './pages/Users';
import ContentManager from './pages/ContentManager';
import MediaCenter from './pages/MediaCenter';
import Settings from './pages/Settings';
import { Unauthorized, NotFound } from './pages/ErrorPages';

const App = () => (
    <AuthProvider>
        <BrowserRouter>
            <Routes>
                {/* Public */}
                <Route path="/login" element={<Login />} />
                <Route path="/unauthorized" element={<Unauthorized />} />

                {/* Protected Dashboard */}
                <Route path="/" element={
                    <ProtectedRoute>
                        <DashboardLayout />
                    </ProtectedRoute>
                }>
                    <Route index element={<Overview />} />
                    <Route path="bookings" element={<Bookings />} />
                    <Route path="exhibitors" element={<Exhibitors />} />
                    <Route path="booths" element={<Booths />} />
                    <Route path="schedule" element={<Schedule />} />
                    <Route path="speakers" element={<Speakers />} />
                    <Route path="faq" element={<FAQ />} />
                    <Route path="announcements" element={<Announcements />} />
                    <Route path="users" element={<Users requiredRole="admin" />} />
                    <Route path="content" element={<ContentManager />} />
                    <Route path="media" element={<MediaCenter />} />
                    <Route path="settings" element={<Settings requiredRole="admin" />} />
                </Route>

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    </AuthProvider>
);

export default App;
