const mongoose = require('mongoose');

let isConnected = false;

const connectMongoDB = async () => {
  if (isConnected) return;
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log('✅ MongoDB connected:', process.env.MONGODB_URI);
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    // Not fatal – MySQL routes still work
  }
};

module.exports = connectMongoDB;
