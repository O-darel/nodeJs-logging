import autocannon from 'autocannon';
import { exec } from 'child_process';
import path from 'path';

const modes = ['OFF', 'COMMON', 'ROBUST']; // Skipping WORKER if Redis isn't running locally

async function runBenchmark(mode: string) {
    console.log(`\n--- Benchmarking Mode: ${mode} ---`);

    // Start server in background with the specified mode
    const serverProcess = exec(`npx ts-node src/index.ts`, {
        env: { ...process.env, LOG_MODE: mode }
    });

    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 3000));

    const result = await autocannon({
        url: 'http://localhost:3000/api/orders',
        method: 'POST',
        connections: 10,
        duration: 10,
        body: JSON.stringify({
            userId: 'user-123',
            items: [{ id: 'p1', name: 'Product 1', price: 100, quantity: 1 }],
            totalAmount: 100,
            cardNumber: '1234567812345678'
        }),
        headers: { 'content-type': 'application/json' }
    });

    console.log(`${mode} Results:`);
    console.log(`Requests/sec: ${result.requests.average}`);
    console.log(`Latency (ms): ${result.latency.average}`);

    // Kill the server process
    serverProcess.kill();
    return result;
}

async function main() {
    const finalResults: any[] = [];
    for (const mode of modes) {
        const res = await runBenchmark(mode);
        finalResults.push({ mode, reqSec: res.requests.average, latency: res.latency.average });
    }

    console.log('\nFinal Comparison Table:');
    console.table(finalResults);
    process.exit(0);
}

main().catch(console.error);
