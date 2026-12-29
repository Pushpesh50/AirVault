import mongoose from 'mongoose';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    readyState,
    status: READY_STATE_LABELS[readyState] ?? 'unknown',
    isConnected: readyState === 1,
    name: readyState === 1 ? mongoose.connection.name : null,
  };
}

export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) throw new Error('MONGODB_URI is not configured');
  await mongoose.connect(uri);
  console.info(`MongoDB connected: ${mongoose.connection.name}`);
}
