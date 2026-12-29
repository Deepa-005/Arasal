
const dns = require('dns');

// Fix MongoDB SRV DNS resolution
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();

console.log("MongoDB URI loaded:", !!process.env.MONGO_URI);
console.log(
  "MongoDB URI starts correctly:",
  process.env.MONGO_URI?.startsWith("mongodb+srv://")
);

const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/cleaner', require('./routes/cleanerRoutes'));
app.use('/api/officer', require('./routes/officerRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(400).json({ message: err.message });
});

// Start server after MongoDB connection
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    console.log('MongoDB connected successfully');

    app.listen(PORT, () => {
      console.log(`Arasal API running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('DB connection failed:', error.message);
    process.exit(1);
  });
