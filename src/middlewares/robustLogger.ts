import { Request, Response, NextFunction } from 'express';
import pino from 'pino';
import { maskSensitiveData } from '../utils/masking';
import { config } from '../config';

const logger = pino({
    level: 'info',
    transport: config.nodeEnv === 'development' ? { target: 'pino-pretty' } : undefined,
});

let logBuffer: any[] = [];

const flushLogs = () => {
    if (logBuffer.length > 0) {
        // In a real app, this might write to a file or a remote service
        logBuffer.forEach((log) => logger.info(log));
        logBuffer = [];
    }
};

setInterval(flushLogs, config.flushInterval);

export const robustLogger = (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    // Mask sensitive data in the request body
    if (req.body) {
        req.body = maskSensitiveData(req.body);
    }

    res.on('finish', () => {
        const logEntry = {
            time: new Date().toISOString(),
            method: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            responseTimeMs: Date.now() - start,
            ip: req.ip,
            userAgent: req.get('user-agent'),
        };

        logBuffer.push(logEntry);

        if (logBuffer.length >= config.bufferSize) {
            flushLogs();
        }
    });

    next();
};
