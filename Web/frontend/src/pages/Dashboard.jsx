import React, { useEffect, useState } from 'react';
import { getDashboardStats } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import './Dashboard.css';

const formatCurrency = (val) => {
  if (!val) return '0 ₫';
  if (val >= 1e9) return `${(val / 1e9).toFixed(1)} tỷ`;
  if (val >= 1e6) return `${(val / 1e6).toFixed(0)} triệu`;
  return `${val.toLocaleString('vi-VN')} ₫`;
};

const COLORS = ['#c8a04a', '#1a1a1a', '#3b82f6', '#22c55e', '#ef4444', '#8b5cf6'];

const StatCard = ({ icon, label, value, sub, color }) => (
  <div className="stat-card" style={{ '--accent': color }}>
    <div className="stat-icon" style={{ background: `${color}18`, color }}>{icon}</div>
    <div className="stat-content">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Đang tải dữ liệu...</div>;
  if (!stats) return <div className="page-error">Không thể tải dữ liệu</div>;

  return (
    <div className="dashboard-page">
      {/* Stat Cards */}
      <div className="stats-grid">
        <StatCard icon="🏢" label="Showroom hoạt động" value={stats.totalShowrooms} color="#c8a04a" />
        <StatCard icon="🚗" label="Xe có sẵn" value={stats.totalCars} color="#3b82f6" />
        <StatCard icon="📋" label="Tổng đơn hàng" value={stats.totalOrders}
          sub={`${stats.pendingOrders} đang xử lý`} color="#22c55e" />
        <StatCard icon="👤" label="Khách hàng" value={stats.totalCustomers} color="#8b5cf6" />
        <StatCard icon="👥" label="Nhân viên" value={stats.totalEmployees} color="#f59e0b" />
        <StatCard icon="💰" label="Doanh thu tháng này"
          value={formatCurrency(stats.monthRevenue)} color="#ef4444" />
      </div>

      {/* Charts Row 1 */}
      <div className="charts-grid">
        <div className="chart-card wide">
          <h3 className="chart-title">Doanh thu theo tháng</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={stats.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `${(v/1e9).toFixed(1)}tỷ`} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => [formatCurrency(v), 'Doanh thu']} />
              <Line type="monotone" dataKey="revenue" stroke="#c8a04a" strokeWidth={2.5}
                dot={{ fill: '#c8a04a', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Xe theo dòng</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={stats.carsByModel} dataKey="count" nameKey="model"
                cx="50%" cy="50%" outerRadius={90} label={({ model, percent }) =>
                  `${model} ${(percent * 100).toFixed(0)}%`}>
                {stats.carsByModel.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="chart-card full-width">
        <h3 className="chart-title">Doanh thu theo Showroom</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={stats.revenueByShowroom} margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="showroom_name" tick={{ fontSize: 11 }} />
            <YAxis tickFormatter={(v) => `${(v/1e9).toFixed(1)}tỷ`} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => [formatCurrency(v), 'Doanh thu']} />
            <Bar dataKey="revenue" fill="#1a1a1a" radius={[4,4,0,0]}>
              {stats.revenueByShowroom.map((_, i) => (
                <Cell key={i} fill={i === 0 ? '#c8a04a' : '#1a1a1a'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
