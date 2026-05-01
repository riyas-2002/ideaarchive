import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import ideaRoutes from './routes/idea.routes.js';
import archiveRoutes from './routes/archive.routes.js';
import adminRoutes from './routes/admin.routes.js';
import feedRoutes from './routes/feed.routes.js';
import { errorHandler } from './middleware/error.middleware.js';

dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/ideas', ideaRoutes);
app.use('/api/archive', archiveRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/feed',  feedRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
