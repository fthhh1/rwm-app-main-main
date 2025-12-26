import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import departmentRoutes from './routes/departments';
import shiftRoutes from './routes/shifts';
import leaveRequestRoutes from './routes/leaveRequests';
import swapRequestRoutes from './routes/swapRequests';
import notificationRoutes from './routes/notifications';
import realtimeRoutes from './routes/realtime';
import performanceRoutes from './routes/performance';
import settingsRoutes from './routes/settings';
import uploadRoutes from './routes/upload';
import locationRoutes from './routes/locations';
import path from 'path';
import prisma from './utils/prisma';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Static dosyalar için (yüklenen resimler)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/leave-requests', leaveRequestRoutes);
app.use('/api/swap-requests', swapRequestRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin/realtime', realtimeRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/locations', locationRoutes);

// Root path
app.get('/', (req, res) => {
  res.json({ 
    message: 'RWM API Server',
    status: 'running',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      auth: '/api/auth',
      users: '/api/users',
      departments: '/api/departments',
      shifts: '/api/shifts'
    }
  });
});

app.get('/health', async (req, res) => {
  try {
    // Veritabanı bağlantısını test et
    await prisma.$queryRaw`SELECT 1 as test`;
    res.json({ 
      status: 'ok',
      server: 'running',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.json({ 
      status: 'ok',
      server: 'running',
      database: 'connection error',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

