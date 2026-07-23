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

  const [users] = await conn.query('SELECT id, username, password, is_active FROM users');
  console.log('=== All users ===');
  for (const u of users) {
    const match123 = await bcrypt.compare('admin123', u.password);
    const matchAdmin = await bcrypt.compare('admin', u.password);
    console.log('id=' + u.id + ' username=' + u.username + ' is_active=' + u.is_active);
    console.log('  admin123 match => ' + match123);
    console.log('  admin match    => ' + matchAdmin);
    console.log('  hash: ' + u.password);
    console.log('');
  }
  await conn.end();
})().catch(e => { console.error(e.message); process.exit(1); });
