import mongoose from 'mongoose';
import env from './env.js';

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log(`MongoDB connected (db: ${mongoose.connection.name})`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
  });

  mongoose.connection.on('error', (error) => {
    // Log message only; never log connection URI or credentials
    console.error('MongoDB connection error:', error.message);
  });
}

/**
 * Connects to MongoDB using Mongoose, preventing duplicate connections.
 */
export async function connectDatabase(uri = env.mongoUri) {
  if (!uri) {
    throw new Error('Cannot connect to MongoDB: MONGO_URI is not configured.');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  registerConnectionListeners();

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

/**
 * Gracefully closes the active Mongoose connection if open.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
