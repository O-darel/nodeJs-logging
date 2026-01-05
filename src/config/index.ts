import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  logMode: (process.env.LOG_MODE || 'COMMON') as 'OFF' | 'COMMON' | 'ROBUST' | 'WORKER',
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  },
  bufferSize: parseInt(process.env.BUFFER_SIZE || '50', 10),
  flushInterval: parseInt(process.env.FLUSH_INTERVAL || '5000', 10),
};
