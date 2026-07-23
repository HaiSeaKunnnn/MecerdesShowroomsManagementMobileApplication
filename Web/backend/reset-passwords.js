/**
 * Reset password cho test users thành 123456
 * Chạy: node reset-admin.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const TEST_USERS = [
  'admin',
  'manager_haxaco_vvk',
  'manager_hcm',
  'manager_danang',
  'staff_hn1',
  'staff_hcm1',
];

const PASSWORD = '123456';

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mercedes_showroom',
  });

  console.log('✅ Kết nối database thành công\n');
  console.log(`🔄 Reset password thành: ${PASSWORD}\n`);

  const hash = await bcrypt.hash(PASSWORD, 10);

  for (const username of TEST_USERS) {
    const [existing] = await conn.query('SELECT id, role FROM users WHERE username = ?', [username]);
    
    if (existing.length === 0) {
      console.log(`⚠️  ${username}: không tìm thấy`);
      continue;
    }

    await conn.query(
      'UPDATE users SET password = ?, is_active = 1 WHERE username = ?',
      [hash, username]
    );
    console.log(`✅ ${username}: reset password thành công`);
  }

  // Kiểm tra lại
  console.log('\n=== KIỂM TRA LẠI ===');
  for (const username of TEST_USERS) {
    const [rows] = await conn.query('SELECT password, is_active FROM users WHERE username = ?', [username]);
    if (rows.length === 0) {
      console.log(`❌ ${username}: không tìm thấy`);
      continue;
    }
    const match = await bcrypt.compare(PASSWORD, rows[0].password);
    console.log(`${match && rows[0].is_active ? '✅' : '❌'} ${username} / ${PASSWORD} → ${match ? 'ĐÚNG' : 'SAI'}`);
  }

  await conn.end();
  console.log('\n✅ Hoàn tất!');
})().catch(e => { 
  console.error('❌ Lỗi:', e.message); 
  process.exit(1); 
});
