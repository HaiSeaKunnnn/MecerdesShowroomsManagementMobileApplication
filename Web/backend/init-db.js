/**
 * Script khởi tạo Database Mercedes Showroom
 * Kết nối trực tiếp MySQL server, tự động tạo DB + bảng + dữ liệu mẫu
 *
 * Chạy: node init-db.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'mercedes_showroom';

async function initDatabase() {
  // Kết nối không chỉ định database để tạo mới nếu chưa có
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4',
  });

  console.log('✅ Kết nối MySQL thành công!');

  try {
    // 1. Tạo database
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Database "${DB_NAME}" sẵn sàng`);

    await conn.query(`USE \`${DB_NAME}\``);

    // 2. Tạo các bảng
    const tables = [
      // users
      `CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        role ENUM('admin','manager','staff') DEFAULT 'staff',
        showroom_id INT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )`,
      // showrooms
      `CREATE TABLE IF NOT EXISTS showrooms (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        address TEXT NOT NULL,
        city VARCHAR(100) NOT NULL,
        province VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(100),
        manager_name VARCHAR(100),
        established_date DATE,
        status ENUM('active','inactive','maintenance') DEFAULT 'active',
        area_sqm DECIMAL(10,2),
        capacity INT DEFAULT 20,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )`,
      // cars
      `CREATE TABLE IF NOT EXISTS cars (
        id INT AUTO_INCREMENT PRIMARY KEY,
        model VARCHAR(100) NOT NULL,
        variant VARCHAR(100),
        year INT NOT NULL,
        color VARCHAR(50) NOT NULL,
        vin VARCHAR(50) NOT NULL UNIQUE,
        engine_type VARCHAR(100),
        transmission ENUM('automatic','manual','semi-auto') DEFAULT 'automatic',
        fuel_type ENUM('petrol','diesel','hybrid','electric') DEFAULT 'petrol',
        price DECIMAL(15,2) NOT NULL,
        import_price DECIMAL(15,2),
        showroom_id INT NOT NULL,
        status ENUM('available','reserved','sold','service') DEFAULT 'available',
        mileage INT DEFAULT 0,
        description TEXT,
        image_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (showroom_id) REFERENCES showrooms(id) ON DELETE RESTRICT
      )`,
      // customers
      `CREATE TABLE IF NOT EXISTS customers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(100),
        address TEXT,
        city VARCHAR(100),
        id_card VARCHAR(20) UNIQUE,
        date_of_birth DATE,
        gender ENUM('male','female','other'),
        customer_type ENUM('individual','corporate') DEFAULT 'individual',
        company_name VARCHAR(150),
        tax_code VARCHAR(20),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )`,
      // employees
      `CREATE TABLE IF NOT EXISTS employees (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        email VARCHAR(100),
        address TEXT,
        id_card VARCHAR(20) UNIQUE,
        date_of_birth DATE,
        gender ENUM('male','female','other'),
        position VARCHAR(100) NOT NULL,
        department ENUM('sales','service','admin','finance','marketing') DEFAULT 'sales',
        showroom_id INT NOT NULL,
        salary DECIMAL(12,2),
        hire_date DATE NOT NULL,
        status ENUM('active','inactive','on_leave') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (showroom_id) REFERENCES showrooms(id) ON DELETE RESTRICT
      )`,
      // orders
      `CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_code VARCHAR(30) NOT NULL UNIQUE,
        customer_id INT NOT NULL,
        car_id INT NOT NULL,
        employee_id INT NOT NULL,
        showroom_id INT NOT NULL,
        sale_price DECIMAL(15,2) NOT NULL,
        discount DECIMAL(15,2) DEFAULT 0,
        final_price DECIMAL(15,2) NOT NULL,
        payment_method ENUM('cash','bank_transfer','installment','leasing') DEFAULT 'cash',
        payment_status ENUM('pending','partial','paid','cancelled') DEFAULT 'pending',
        order_date DATE NOT NULL,
        delivery_date DATE,
        status ENUM('pending','confirmed','processing','delivered','cancelled') DEFAULT 'pending',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
        FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE RESTRICT,
        FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE RESTRICT,
        FOREIGN KEY (showroom_id) REFERENCES showrooms(id) ON DELETE RESTRICT
      )`,
      // service_appointments
      `CREATE TABLE IF NOT EXISTS service_appointments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT NOT NULL,
        car_vin VARCHAR(50) NOT NULL,
        car_model VARCHAR(100),
        showroom_id INT NOT NULL,
        service_type VARCHAR(100) NOT NULL,
        appointment_date DATETIME NOT NULL,
        status ENUM('scheduled','in_progress','completed','cancelled') DEFAULT 'scheduled',
        technician_id INT,
        estimated_cost DECIMAL(12,2),
        actual_cost DECIMAL(12,2),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
        FOREIGN KEY (showroom_id) REFERENCES showrooms(id) ON DELETE RESTRICT
      )`,
    ];

    for (const sql of tables) {
      await conn.query(sql);
    }
    console.log('✅ Tất cả bảng đã được tạo');

    // 3. Kiểm tra xem đã có dữ liệu chưa
    const [[{ cnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM showrooms');
    if (cnt > 0) {
      console.log('ℹ️  Dữ liệu mẫu đã tồn tại, bỏ qua bước seed.');
    } else {
      await seedData(conn);
      console.log('✅ Đã thêm dữ liệu mẫu thành công');
    }

    console.log('\n🎉 Khởi tạo database hoàn tất!');
    console.log(`   Database : ${DB_NAME}`);
    console.log(`   Host     : ${process.env.DB_HOST}:${process.env.DB_PORT}`);
    console.log('\n   Tài khoản đăng nhập:');
    console.log('   Username : admin');
    console.log('   Password : admin123\n');
  } finally {
    await conn.end();
  }
}

async function seedData(conn) {
  // Showrooms
  await conn.query(`
    INSERT INTO showrooms (name, address, city, province, phone, email, manager_name, established_date, area_sqm, capacity) VALUES
    ('Mercedes-Benz Hà Nội - Trung Hòa', '56 Lê Văn Lương, Trung Hòa, Cầu Giấy', 'Hà Nội', 'Hà Nội', '024 3836 5555', 'hanoi.trunghoa@mercedes-benz.vn', 'Nguyễn Văn Minh', '2010-03-15', 2500.00, 50),
    ('Mercedes-Benz Hà Nội - Đống Đa', '215 Nguyễn Lương Bằng, Đống Đa', 'Hà Nội', 'Hà Nội', '024 3851 9999', 'hanoi.dongda@mercedes-benz.vn', 'Trần Thị Lan', '2012-07-20', 2000.00, 40),
    ('Mercedes-Benz TP.HCM - Bình Thạnh', '27 Ung Văn Khiêm, Bình Thạnh', 'TP. Hồ Chí Minh', 'TP. Hồ Chí Minh', '028 5412 6868', 'hcm.binhthanh@mercedes-benz.vn', 'Lê Hoàng Nam', '2008-11-01', 3000.00, 60),
    ('Mercedes-Benz TP.HCM - Quận 2', '18 Đồng Văn Cống, Thạnh Mỹ Lợi, Quận 2', 'TP. Hồ Chí Minh', 'TP. Hồ Chí Minh', '028 3620 0000', 'hcm.quan2@mercedes-benz.vn', 'Phạm Thị Hoa', '2015-05-10', 2800.00, 55),
    ('Mercedes-Benz Đà Nẵng', '216 Điện Biên Phủ, Thanh Khê', 'Đà Nẵng', 'Đà Nẵng', '0236 362 8888', 'danang@mercedes-benz.vn', 'Võ Văn Hùng', '2014-09-25', 1800.00, 35)
  `);

  // Customers
  await conn.query(`
    INSERT INTO customers (full_name, phone, email, address, city, id_card, gender, customer_type) VALUES
    ('Nguyễn Hoàng Anh', '0901 234 567', 'hoang.anh@gmail.com', '12 Phố Huế, Hai Bà Trưng', 'Hà Nội', '001089001234', 'male', 'individual'),
    ('Trần Thị Bích Ngọc', '0912 345 678', 'bich.ngoc@yahoo.com', '45 Lê Lợi, Quận 1', 'TP. Hồ Chí Minh', '079089005678', 'female', 'individual'),
    ('Công ty TNHH Đại Việt', '028 3823 4567', 'contact@daiviet.vn', '88 Nguyễn Huệ, Quận 1', 'TP. Hồ Chí Minh', NULL, NULL, 'corporate'),
    ('Lê Minh Tuấn', '0933 456 789', 'minh.tuan@gmail.com', '32 Bạch Đằng, Hải Châu', 'Đà Nẵng', '048089009012', 'male', 'individual'),
    ('Phạm Quỳnh Như', '0944 567 890', 'quynh.nhu@gmail.com', '78 Trần Phú, Ba Đình', 'Hà Nội', '001089003456', 'female', 'individual')
  `);

  // Employees
  await conn.query(`
    INSERT INTO employees (full_name, phone, email, position, department, showroom_id, salary, hire_date, gender) VALUES
    ('Nguyễn Văn An', '0901 111 222', 'van.an@mercedes.vn', 'Chuyên viên bán hàng', 'sales', 1, 15000000, '2018-06-01', 'male'),
    ('Lê Thị Mai', '0912 222 333', 'thi.mai@mercedes.vn', 'Tư vấn bán hàng cao cấp', 'sales', 1, 18000000, '2016-03-15', 'female'),
    ('Trần Văn Bình', '0923 333 444', 'van.binh@mercedes.vn', 'Kỹ thuật viên', 'service', 3, 14000000, '2019-01-10', 'male'),
    ('Hoàng Thị Cúc', '0934 444 555', 'thi.cuc@mercedes.vn', 'Chuyên viên bán hàng', 'sales', 3, 15000000, '2020-08-20', 'female'),
    ('Võ Minh Đức', '0945 555 666', 'minh.duc@mercedes.vn', 'Quản lý kho', 'admin', 5, 12000000, '2017-11-05', 'male')
  `);

  // Cars
  await conn.query(`
    INSERT INTO cars (model, variant, year, color, vin, engine_type, price, import_price, showroom_id, status) VALUES
    ('C-Class', 'C 200 Avantgarde', 2024, 'Polar White', 'WDD2050422F123456', '1.5L Turbo 4-cylinder', 1680000000, 1400000000, 1, 'available'),
    ('E-Class', 'E 300 AMG', 2024, 'Obsidian Black', 'WDD2130422F234567', '2.0L Turbo 4-cylinder', 2850000000, 2400000000, 1, 'available'),
    ('GLC', 'GLC 200 4MATIC', 2024, 'Selenite Grey', 'WDC2539542F345678', '1.5L Turbo 4-cylinder', 2339000000, 1950000000, 1, 'reserved'),
    ('S-Class', 'S 450 L', 2024, 'Manufaktur Diamond White', 'WDD2221762A456789', '3.0L Turbo V6', 6999000000, 5800000000, 3, 'available'),
    ('GLE', 'GLE 450 4MATIC', 2024, 'Mojave Silver', 'WDC1671682A567890', '3.0L Turbo V6', 4559000000, 3800000000, 3, 'available'),
    ('A-Class', 'A 200 Hatchback', 2023, 'Solar Beam', 'WDD1770422F678901', '1.3L Turbo 4-cylinder', 1349000000, 1100000000, 2, 'available'),
    ('CLA', 'CLA 200 Coupe', 2024, 'Mountain Grey', 'WDD1172422F789012', '1.3L Turbo 4-cylinder', 1729000000, 1450000000, 4, 'available'),
    ('GLS', 'GLS 450 4MATIC', 2024, 'Iridium Silver', 'WDC1671582A890123', '3.0L Turbo V6', 5499000000, 4600000000, 4, 'available'),
    ('AMG GT', 'AMG GT 63 S', 2024, 'Designo Graphite Grey', 'WDD1902862A901234', '4.0L Turbo V8', 12500000000, 10500000000, 5, 'available'),
    ('EQS', 'EQS 450+', 2024, 'High-tech Silver', 'W1K2970871A012345', 'Electric 245kW', 4999000000, 4200000000, 5, 'available')
  `);

  // Orders
  await conn.query(`
    INSERT INTO orders (order_code, customer_id, car_id, employee_id, showroom_id, sale_price, discount, final_price, payment_method, payment_status, order_date, status) VALUES
    ('MB-HN-2024-001', 1, 1, 1, 1, 1680000000, 50000000, 1630000000, 'bank_transfer', 'paid', '2024-01-15', 'delivered'),
    ('MB-HCM-2024-002', 2, 4, 4, 3, 6999000000, 200000000, 6799000000, 'installment', 'partial', '2024-02-20', 'delivered'),
    ('MB-HN-2024-003', 5, 2, 2, 1, 2850000000, 100000000, 2750000000, 'cash', 'paid', '2024-03-10', 'delivered'),
    ('MB-DN-2024-004', 4, 9, 5, 5, 12500000000, 500000000, 12000000000, 'leasing', 'pending', '2024-04-05', 'processing'),
    ('MB-HCM-2024-005', 3, 5, 4, 3, 4559000000, 150000000, 4409000000, 'bank_transfer', 'paid', '2024-04-18', 'delivered')
  `);

  // Admin user (password: admin123)
  await conn.query(`
    INSERT INTO users (username, password, full_name, email, role) VALUES
    ('admin', '$2a$10$H1cuV5UCnyi790QA5fiqmOZyNocgWClnoJiKajng7k.nRjv3M5Dty', 'Quản trị viên', 'admin@mercedes-benz.vn', 'admin')
  `);
}

initDatabase().catch((err) => {
  console.error('❌ Lỗi khởi tạo database:', err.message);
  process.exit(1);
});
