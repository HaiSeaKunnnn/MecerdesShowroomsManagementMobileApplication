require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectMongoDB = require('./config/mongodb');

const app = express();

// Connect MongoDB (non-blocking – MySQL routes still work if Mongo is down)
connectMongoDB();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/showrooms', require('./routes/showrooms'));
app.use('/api/car-models', require('./routes/car-models'));
app.use('/api/cars', require('./routes/cars'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/employees', require('./routes/employees'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/reviews', require('./routes/reviews'));   // ← MongoDB reviews

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Mercedes Showroom API is running', timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
// Lắng nghe trên 0.0.0.0 để cả emulator (10.0.2.2) và real device (192.168.x.x) đều kết nối được
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Mercedes Showroom API running on http://0.0.0.0:${PORT}`);
  console.log(`   → Emulator  : http://10.0.2.2:${PORT}/api/health`);
  console.log(`   → Real device: http://192.168.100.221:${PORT}/api/health`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
});
