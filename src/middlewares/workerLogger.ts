import { Request, Response, NextFunction } from 'express';
import Redis from 'ioredis';
import { config } from '../config';

const pub = new Redis({
    host: config.redis.host,
    port: config.redis.port,
    // Low retry strategy for logging to not block main thread
    retryStrategy: (times) => Math.min(times * 50, 2000),
});

pub.on('error', (err) => {
    // Just log error, don't crash
    console.error('Redis Pub Error:', err.message);
});

export const workerLogger = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    res.on('finish', () => {
        const logData = {
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            latency: Date.now() - start,
            timestamp: Date.now(),
        };

        pub.publish('api_logs', JSON.stringify(logData)).catch((err) => {
            // Silently fail to not affect the main thread
        });
    });

    next();
};
