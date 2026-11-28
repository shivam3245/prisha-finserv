import type { NextFunction, Request, Response } from 'express';
import type { DbClient } from './db.js';

export interface RequestLogEntry {
  timestamp: string;
  method: string;
  path: string;
  statusCode: number;
  durationMs: number;
}

export class ApiMonitor {
  private readonly startedAt = Date.now();
  private totalRequests = 0;
  private clientErrors = 0;
  private serverErrors = 0;
  private totalDurationMs = 0;
  private recentLogs: RequestLogEntry[] = [];

  middleware() {
    return (req: Request, res: Response, next: NextFunction): void => {
      if (!req.path.startsWith('/api')) {
        next();
        return;
      }

      const start = performance.now();
      res.on('finish', () => {
        const durationMs = Math.round((performance.now() - start) * 100) / 100;
        const statusCode = res.statusCode;

        this.totalRequests += 1;
        this.totalDurationMs += durationMs;
        if (statusCode >= 400 && statusCode < 500) this.clientErrors += 1;
        if (statusCode >= 500) this.serverErrors += 1;

        this.recentLogs.unshift({
          timestamp: new Date().toISOString(),
          method: req.method,
          path: req.originalUrl,
          statusCode,
          durationMs,
        });

        if (this.recentLogs.length > 50) {
          this.recentLogs.length = 50;
        }
      });

      next();
    };
  }

  async getReport(db: DbClient) {
    let dbOk = true;
    let dbLatencyMs = 0;
    try {
      dbLatencyMs = await db.ping();
    } catch {
      dbOk = false;
    }

    const avgLatencyMs =
      this.totalRequests > 0 ? Math.round((this.totalDurationMs / this.totalRequests) * 100) / 100 : 0;

    return {
      status: dbOk ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor((Date.now() - this.startedAt) / 1000),
      database: {
        engine: db.engine,
        ok: dbOk,
        latencyMs: dbLatencyMs,
      },
      metrics: {
        totalRequests: this.totalRequests,
        clientErrors4xx: this.clientErrors,
        serverErrors5xx: this.serverErrors,
        avgLatencyMs,
      },
      recentLogs: this.recentLogs.slice(0, 20),
    };
  }
}
