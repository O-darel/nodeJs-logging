import express from 'express';
import { config } from './config';
import orderRoutes from './routes/orderRoutes';
import { commonLogger } from './middlewares/commonLogger';
import { robustLogger } from './middlewares/robustLogger';
import { workerLogger } from './middlewares/workerLogger';

const app = express();

app.use(express.json());

// Apply logging middleware based on config
console.log(`Current Log Mode: ${config.logMode}`);

if (config.logMode === 'COMMON') {
    app.use(commonLogger);
} else if (config.logMode === 'ROBUST') {
    app.use(robustLogger);
} else if (config.logMode === 'WORKER') {
    app.use(workerLogger);
}

app.use('/api/orders', orderRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.listen(config.port, () => {
    console.log(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
});
