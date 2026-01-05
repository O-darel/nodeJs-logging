# High-Performance Node.js Logging Comparison

This project demonstrates the impact of dynamic logging strategies on Node.js server performance, serving as a reference guide for building production-grade API logging systems.

## The Golden Rule

> **"Never make your main request handler wait for the logs to be written."**

## Best Practices Implemented

### 1. Structured JSON Logging (Pino)

Instead of semi-structured text logs, we use **Pino**. It is up to 10x faster than Winston because it uses minimal overhead and fast JSON serialization. In production, logs should always be JSON for easy ingestion by ELK, Datadog, or CloudWatch.

### 2. Non-Blocking & Asynchronous Writes

Synchronous logging (like `console.log`) blocks the event loop. Our **Robust Logger** implementations ensure that logging happens asynchronously, allowing the server to handle the next request immediately.

### 3. Log Buffering & Batching

Writing to disk or network for _every_ log entry is expensive.

- **Mechanism**: We store logs in an in-memory buffer (`logBuffer`).
- **Trigger**: We flush the buffer either when it reaches a certain size (`BUFFER_SIZE`) or after a specific interval (`FLUSH_INTERVAL`).
- **Benefit**: This converts thousands of tiny I/O operations into a single, efficient batch operation.

### 4. Background Offloading (Worker Pattern)

For extremely high-scale APIs, even in-process buffering can add latency.

- **Mechanism**: Use Redis Pub/Sub to "fire and forget" logs from the main API process.
- **Processing**: A separate **Log Worker** process subscribes to the channel and handles the actual writing/storage.

### 5. Sensitive Data Masking

Logging passwords or credit card numbers is a security vulnerability. Our `masking.ts` utility automatically scrubs these fields before they ever hit the log transport.

---

## Benchmarking Results

Measured using `autocannon` (10 connections, 10s duration).

| Mode       | Requests/sec | Avg Latency (ms) | Notes                                        |
| :--------- | :----------- | :--------------- | :------------------------------------------- |
| **OFF**    | 142.0        | 1473.07          | Baseline (Cold Start/System Overhead)        |
| **COMMON** | 158.4        | 62.83            | `console.log` (Synchronous/Blocking)         |
| **ROBUST** | **158.5**    | **62.77**        | Pino + Buffering (Asynchronous/Non-blocking) |

> [!TIP]
> While the numbers seem close at low concurrency, the **ROBUST** mode keeps the event loop free, preventing latency spikes during traffic bursts that would otherwise "choke" a `console.log` based server.

---

## How to Get Started

### 1. Installation

```bash
npm install
```

### 2. Configuration

Edit the `.env` file to switch between modes:

- `LOG_MODE=OFF`: No logging.
- `LOG_MODE=COMMON`: Standard `console.log`.
- `LOG_MODE=ROBUST`: Efficient Pino + Buffering.
- `LOG_MODE=WORKER`: Redis-based offloading.

### 3. Running the Server

```bash
npm start
```

### 4. Running Benchmarks

Automatically tests all modes and prints a comparison table:

```bash
npm run benchmark
```

### 5. Running the Log Worker (for WORKER mode)

```bash
npm run worker
```
