import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import { seedDatabase } from './utils/seeder.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import caseRoutes from './routes/caseRoutes.js';
import staffRoutes from './routes/staffRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import meetingRoutes from './routes/meetingRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

// Load environment variables
dotenv.config();

// Establish MongoDB connection
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// API Status Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'Healthy',
    timestamp: new Date(),
    service: 'High Court Patan Legal System API'
  });
});

// Bind API Routes
app.use('/api/auth', authRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : {}
  });
});

// Database seeding then launch server
const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    // Run database seeder
    await seedDatabase();
    
    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`High Court Patan Server is running on port ${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
      console.log(`====================================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
  }
};

startServer();
