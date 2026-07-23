require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mercedes_showroom'
  });

  // Kiểm tra user hiện tại
  const [users] = await conn.query('SELECT id, username, password, is_active FROM users WHERE username = ?', ['admin']);
  
  if (users.length === 0) {
    console.log('[!] Không tìm thấy user admin -> đang tạo mới...');
    const hash = await bcrypt.hash('admin123', 10);
    await conn.query(
      "INSERT INTO users (username, password, full_name, email, role, is_active) VALUES (?, ?, ?, ?, ?, ?)",
      ['admin', hash, 'Quản trị viên', 'admin@mercedes-benz.vn', 'admin', 1]
    );
    console.log('[OK] Tạo user admin thành công. Password: admin123');
  } else {
    const u = users[0];
    const currentMatch = await bcrypt.compare('admin123', u.password);
    console.log('User tìm thấy: id=' + u.id + ' is_active=' + u.is_active);
    console.log('Hash hiện tại khớp admin123? => ' + currentMatch);

    if (!currentMatch || !u.is_active) {
      const newHash = await bcrypt.hash('admin123', 10);
      await conn.query(
        'UPDATE users SET password = ?, is_active = 1 WHERE username = ?',
        [newHash, 'admin']
      );
      console.log('[OK] Đã reset password admin về "admin123" và bật is_active=1');
    } else {
      console.log('[OK] Password admin123 đã đúng và tài khoản đang active - không cần sửa gì.');
    }
  }

  // Xác nhận cuối
  const [verify] = await conn.query('SELECT id, username, is_active FROM users WHERE username = ?', ['admin']);
  const [vHash] = await conn.query('SELECT password FROM users WHERE username = ?', ['admin']);
  const finalCheck = await bcrypt.compare('admin123', vHash[0].password);
  console.log('');
  console.log('=== Kết quả cuối ===');
  console.log('username : admin');
  console.log('password : admin123');
  console.log('is_active: ' + verify[0].is_active);
  console.log('Xác nhận login sẽ thành công? => ' + finalCheck);

  await conn.end();
})().catch(e => { console.error('Lỗi:', e.message); process.exit(1); });
