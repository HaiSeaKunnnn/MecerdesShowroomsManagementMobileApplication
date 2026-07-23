import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const NAV_ITEMS = [
  { path: '/', icon: '⊞', label: 'Tổng quan' },
  { path: '/showrooms', icon: '🏢', label: 'Showroom' },
  { path: '/cars', icon: '🚗', label: 'Quản lý xe' },
  { path: '/customers', icon: '👤', label: 'Khách hàng' },
  { path: '/employees', icon: '👥', label: 'Nhân viên' },
  { path: '/orders',  icon: '📋', label: 'Đơn hàng' },
  { path: '/reviews', icon: '⭐', label: 'Đánh giá' },
];

const Sidebar = ({ collapsed, onToggle }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">☆</span>
          {!collapsed && (
            <div className="logo-text">
              <span className="logo-brand">Mercedes-Benz</span>
              <span className="logo-sub">Management System</span>
            </div>
          )}
        </div>
        <button className="sidebar-toggle" onClick={onToggle}>
          {collapsed ? '›' : '‹'}
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            title={collapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!collapsed && <span className="nav-label">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        {!collapsed && (
          <div className="user-info">
            <div className="user-avatar">{user?.full_name?.[0] || 'A'}</div>
            <div className="user-details">
              <span className="user-name">{user?.full_name}</span>
              <span className="user-role">{user?.role}</span>
            </div>
          </div>
        )}
        <button className="logout-btn" onClick={handleLogout} title="Đăng xuất">
          ⏻
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
