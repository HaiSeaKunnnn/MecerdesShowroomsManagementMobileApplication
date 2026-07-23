/**
 * Thêm missing users vào database nếu chưa tồn tại
 * Chạy: node insert-missing-users.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const MISSING_USERS = [
  {
    username: 'manager_hcm',
    password: '123456',
    full_name: 'Manager TP.HCM - Bình Thạnh',
    email: 'manager.hcm@mercedes-benz.vn',
    role: 'manager',
    showroom_id: 3,
  },
  {
    username: 'manager_danang',
    password: '123456',
    full_name: 'Manager Đà Nẵng',
    email: 'manager.danang@mercedes-benz.vn',
    role: 'manager',
    showroom_id: 5,
  },
  {
    username: 'staff_hn1',
    password: '123456',
    full_name: 'Nhân viên Hà Nội 1',
    email: 'staff.hn1@mercedes-benz.vn',
    role: 'staff',
    showroom_id: 1,
  },
  {
    username: 'staff_hcm1',
    password: '123456',
    full_name: 'Nhân viên HCM 1',
    email: 'staff.hcm1@mercedes-benz.vn',
    role: 'staff',
    showroom_id: 3,
  },
];

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mercedes_showroom',
  });

  console.log('✅ Kết nối database thành công\n');

  for (const u of MISSING_USERS) {
    const [existing] = await conn.query('SELECT id FROM users WHERE username = ?', [u.username]);
    
    if (existing.length > 0) {
      console.log(`⚠️  ${u.username}: đã tồn tại (bỏ qua)`);
      continue;
    }

    const hash = await bcrypt.hash(u.password, 10);
    await conn.query(
      'INSERT INTO users (username, password, full_name, email, role, showroom_id, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [u.username, hash, u.full_name, u.email, u.role, u.showroom_id]
    );
    console.log(`✅ ${u.username}: thêm thành công`);
  }

  // Kiểm tra lại
  console.log('\n=== KIỂM TRA LẠI ===');
  for (const u of MISSING_USERS) {
    const [rows] = await conn.query('SELECT password, is_active FROM users WHERE username = ?', [u.username]);
    if (rows.length === 0) {
      console.log(`❌ ${u.username}: không tìm thấy`);
      continue;
    }
    const match = await bcrypt.compare(u.password, rows[0].password);
    console.log(`${match && rows[0].is_active ? '✅' : '❌'} ${u.username} / ${u.password} → ${match ? 'ĐÚNG' : 'SAI'}`);
  }

  await conn.end();
  console.log('\n✅ Hoàn tất!');
})().catch(e => { 
  console.error('❌ Lỗi:', e.message); 
  process.exit(1); 
});
