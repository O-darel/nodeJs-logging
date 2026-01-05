import Redis from 'ioredis';
import { config } from '../src/config';

const sub = new Redis({
    host: config.redis.host,
    port: config.redis.port,
});

console.log('Worker started, listening for api_logs...');

sub.subscribe('api_logs', (err) => {
    if (err) {
        console.error('Failed to subscribe:', err.message);
    }
});

sub.on('message', (channel, message) => {
    if (channel === 'api_logs') {
        const logData = JSON.parse(message);
        // In a real app, this would write to a DB or Log management system
        console.log('[WORKER LOG]:', logData);
    }
});
