import React, { useEffect, useState } from 'react';
import { Ticket, Building2, Users, Calendar, TrendingUp, Activity, Clock, Bell } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import { bookingsService, exhibitorsService, usersService, notificationsService } from '../services';
import '../components/ui/UI.css';

const areaData = [
    { month: 'Jan', bookings: 0 }, { month: 'Feb', bookings: 12 }, { month: 'Mar', bookings: 34 },
    { month: 'Apr', bookings: 58 }, { month: 'May', bookings: 91 }, { month: 'Jun', bookings: 127 },
];

const pieData = [
    { name: 'Visitor', value: 45, color: '#94a3b8' },
    { name: 'Professional', value: 38, color: '#00dcdc' },
    { name: 'VIP', value: 17, color: '#f59e0b' },
];

const Overview = () => {
    const [stats, setStats] = useState({ bookings: 0, exhibitors: 0, users: 0 });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const [{ data: b }, { data: e }, { data: u }, { data: rb }] = await Promise.all([
                bookingsService.getAll(),
                exhibitorsService.getAll(),
                usersService.getAll(),
                bookingsService.getAll({ order: { col: 'created_at', asc: false }, limit: 5 }),
            ]);
            setStats({ bookings: b?.length || 0, exhibitors: e?.length || 0, users: u?.length || 0 });
            setRecentBookings(rb || []);
            setLoading(false);
        };
        load();
    }, []);

    return (
        <div>
            <div className="page-title-row">
                <div>
                    <h1 className="page-title">Dashboard Overview</h1>
                    <p className="page-subtitle">EGYMEDICA 2026 · Real-time platform snapshot</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-4 mb-8">
                <StatCard label="Total Bookings" value={stats.bookings} icon={Ticket} color="cyan" loading={loading} trend="Live registration count" />
                <StatCard label="Exhibitors" value={stats.exhibitors} icon={Building2} color="teal" loading={loading} trend="Registered companies" />
                <StatCard label="Platform Users" value={stats.users} icon={Users} color="purple" loading={loading} trend="Admin & editor accounts" />
                <StatCard label="Days to Event" value={147} icon={Calendar} color="yellow" trend="Oct 14–16, 2026" />
            </div>

            {/* Charts row */}
            <div className="grid-charts mb-8">
                <div className="card">
                    <p className="section-title">Booking Trend</p>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={areaData}>
                            <defs>
                                <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00dcdc" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#00dcdc" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="month" stroke="#475569" tick={{ fontSize: 11 }} />
                            <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
                            <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                            <Area type="monotone" dataKey="bookings" stroke="#00dcdc" fill="url(#colorB)" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="card">
                    <p className="section-title">Pass Distribution</p>
                    <PieChart width={200} height={160} style={{ margin: '0 auto' }}>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                            {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: 'var(--bg-card)', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12 }} />
                    </PieChart>
                    <div className="flex flex-col gap-2" style={{ marginTop: '0.75rem' }}>
                        {pieData.map(item => (
                            <div key={item.name} className="flex items-center gap-2" style={{ fontSize: '0.8rem' }}>
                                <span style={{ width: 8, height: 8, borderRadius: 2, background: item.color, flexShrink: 0 }} />
                                <span className="text-secondary">{item.name}</span>
                                <span className="text-primary" style={{ marginLeft: 'auto', fontWeight: 600 }}>{item.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent bookings */}
            <div className="card">
                <p className="section-title">Recent Bookings</p>
                {loading ? (
                    [...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 44, marginBottom: 8 }} />)
                ) : recentBookings.length === 0 ? (
                    <p className="text-muted" style={{ textAlign: 'center', padding: '2rem 0' }}>No bookings yet.</p>
                ) : (
                    <div className="table-wrapper" style={{ marginTop: '0.75rem' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th><th>Email</th><th>Pass</th><th>Status</th><th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentBookings.map(b => (
                                    <tr key={b.id}>
                                        <td>{b.full_name}</td>
                                        <td className="text-secondary">{b.email}</td>
                                        <td><Badge value={b.pass_type} /></td>
                                        <td><Badge value={b.status} /></td>
                                        <td className="text-secondary">{new Date(b.created_at).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Overview;
