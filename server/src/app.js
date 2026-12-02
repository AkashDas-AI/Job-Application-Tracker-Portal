import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';
import apiRoutes from './routes/index.js';
import AppError from './utils/AppError.js';

const app = express();

// Security headers
app.use(helmet());

// Credentialed CORS restricted to configured frontend origin (never wildcard '*')
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || origin === env.clientUrl) {
        return callback(null, true);
      }
      return callback(new AppError('Origin not allowed by CORS policy', 403));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  })
);

// Parse JSON request bodies and HTTP-only cookies
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// Rate limiting & API routes
app.use('/api', apiLimiter, apiRoutes);

// Centralized 404 and error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
