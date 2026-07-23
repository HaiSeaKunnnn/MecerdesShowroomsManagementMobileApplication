# Mercedes-Benz Showroom Management System

Hệ thống quản lý chuỗi showroom Mercedes-Benz sử dụng React + Node.js + MySQL.

## Cấu trúc dự án

```
Web/
├── backend/          # Node.js + Express API
├── frontend/         # React Application
└── database/         # SQL Schema
```

## Tính năng

- **Tổng quan (Dashboard)**: Thống kê doanh thu, biểu đồ theo tháng/showroom/dòng xe
- **Quản lý Showroom**: CRUD chuỗi showroom toàn quốc
- **Quản lý Xe**: Kho xe theo showroom, trạng thái (có sẵn/đặt cọc/đã bán)
- **Khách hàng**: Quản lý khách hàng cá nhân & doanh nghiệp
- **Nhân viên**: Quản lý nhân viên theo showroom & phòng ban
- **Đơn hàng**: Tạo & theo dõi hợp đồng bán xe, thanh toán

## Yêu cầu

- Node.js >= 16
- MySQL >= 8.0
- npm hoặc yarn

## Hướng dẫn cài đặt

### 1. Tạo Database

```bash
mysql -u root -p < database/schema.sql
```

### 2. Cấu hình Backend

```bash
cd backend
# Sửa file .env với thông tin MySQL của bạn
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=your_password

npm install
npm run dev
```

Backend chạy tại: http://localhost:5000

### 3. Khởi chạy Frontend

```bash
cd frontend
npm install
npm start
```

Frontend chạy tại: http://localhost:3000

## Đăng nhập

- **Username**: admin
- **Password**: admin123

> Lưu ý: Password trong DB là bcrypt hash. Chạy script sau để tạo hash đúng:
>
> ```bash
> cd backend
> node -e "const b=require('bcryptjs'); b.hash('admin123',10).then(h=>console.log(h))"
> ```
>
> Sau đó cập nhật vào DB: `UPDATE users SET password='<hash>' WHERE username='admin';`

## API Endpoints

| Method              | Endpoint             | Mô tả              |
| ------------------- | -------------------- | ------------------ |
| POST                | /api/auth/login      | Đăng nhập          |
| GET                 | /api/dashboard/stats | Thống kê tổng quan |
| GET/POST/PUT/DELETE | /api/showrooms       | Quản lý showroom   |
| GET/POST/PUT/DELETE | /api/cars            | Quản lý xe         |
| GET/POST/PUT/DELETE | /api/customers       | Quản lý khách hàng |
| GET/POST/PUT/DELETE | /api/employees       | Quản lý nhân viên  |
| GET/POST/PUT        | /api/orders          | Quản lý đơn hàng   |

## Tech Stack

**Backend**: Node.js, Express, MySQL2, JWT, bcryptjs  
**Frontend**: React 18, React Router v6, Recharts, Axios  
**Database**: MySQL 8
