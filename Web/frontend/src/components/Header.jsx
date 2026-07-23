import React from 'react';
import './Header.css';

const ROUTE_TITLES = {
  '/': 'Tổng quan hệ thống',
  '/showrooms': 'Quản lý Showroom',
  '/cars': 'Quản lý Xe',
  '/customers': 'Khách hàng',
  '/employees': 'Nhân viên',
  '/orders': 'Đơn hàng',
};

const Header = ({ currentPath }) => {
  const title = ROUTE_TITLES[currentPath] || 'Mercedes-Benz';

  return (
    <header className="main-header">
      <div className="header-left">
        <h1 className="header-title">{title}</h1>
      </div>
      <div className="header-right">
        <div className="header-badge">
          <span className="badge-dot"></span>
          <span className="badge-text">Mercedes-Benz Vietnam</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
