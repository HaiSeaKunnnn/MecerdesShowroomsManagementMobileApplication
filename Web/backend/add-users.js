/**
 * Lấy dữ liệu users từ MySQL database và kiểm tra đăng nhập
 * Chạy: node add-users.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mercedes_showroom',
  });

  console.log('✅ Kết nối database thành công\n');

  // Lấy tất cả users từ database
  const [users] = await conn.query(
    'SELECT id, username, password, full_name, email, role, showroom_id, is_active FROM users ORDER BY role DESC, username'
  );

  if (users.length === 0) {
    console.log('⚠️  Không có user nào trong database!');
    await conn.end();
    return;
  }

  console.log(`📋 Tổng cộng ${users.length} users:\n`);
  console.log('=== DANH SÁCH USERS ===');
  for (const u of users) {
    const status = u.is_active ? '🟢' : '🔴';
    console.log(`${status} [${u.role.toUpperCase()}] ${u.username}`);
    console.log(`   └─ Full name: ${u.full_name}`);
    console.log(`   └─ Email: ${u.email}`);
    console.log(`   └─ Showroom ID: ${u.showroom_id}`);
    console.log(`   └─ Active: ${u.is_active ? 'Có' : 'Không'}`);
    console.log();
  }

  // Kiểm tra đăng nhập cho những user có password thông thường
  console.log('=== KIỂM TRA ĐĂNG NHẬP ===');
  console.log('Nhập username + password để kiểm tra:\n');
  
  const testUsers = [
    { username: 'admin', password: '123456' },
    { username: 'manager_haxaco_vvk', password: '123456' },
    { username: 'manager_hcm', password: '123456' },
    { username: 'staff_hn1', password: '123456' },
  ];

  for (const test of testUsers) {
    const user = users.find(u => u.username === test.username);
    if (!user) {
      console.log(`❌ ${test.username}: không tìm thấy`);
      continue;
    }
    if (!user.is_active) {
      console.log(`❌ ${test.username}: không hoạt động (is_active=0)`);
      continue;
    }
    try {
      const match = await bcrypt.compare(test.password, user.password);
      console.log(`${match ? '✅' : '❌'} ${test.username} / ${test.password} → ${match ? 'ĐÚNG' : 'SAI'}`);
    } catch (e) {
      console.log(`❌ ${test.username}: lỗi so sánh password (${e.message})`);
    }
  }

  await conn.end();
  console.log('\n✅ Hoàn tất!');
})().catch(e => { 
  console.error('❌ Lỗi:', e.message); 
  process.exit(1); 
});

