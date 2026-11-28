import 'dotenv/config';
import 'node:fs';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { initDatabase, type DbClient } from './db.js';
import { requireAdmin, signAdminToken, type AuthenticatedRequest } from './auth.js';
import { ApiMonitor } from './monitor.js';
import {
  createAdvisorSchema,
  createLeadSchema,
  loginSchema,
  updateAdvisorSchema,
  updateLeadSchema,
} from './validators.js';

export interface AppInstance {
  app: express.Express;
  db: DbClient;
  monitor: ApiMonitor;
}

export async function createApp(options?: { dbPath?: string; databaseUrl?: string }): Promise<AppInstance> {
  const db = await initDatabase(options);
  const monitor = new ApiMonitor();
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '256kb' }));
  app.use(monitor.middleware());

  // Health & Readiness Endpoint
  app.get('/api/health', async (_req, res) => {
    const report = await monitor.getReport(db);
    res.status(report.status === 'ok' ? 200 : 503).json({
      status: report.status,
      uptimeSeconds: report.uptimeSeconds,
      database: report.database,
      timestamp: report.timestamp,
    });
  });

  // Public Lead Submission
  app.post('/api/leads', async (req, res) => {
    const parsed = createLeadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { fullName, phone, email, city, serviceCategory, calculatorSnapshot, message } = parsed.data;
    const insertSql =
      db.engine === 'postgres'
        ? `INSERT INTO leads (full_name, phone, email, city, service_category, calculator_snapshot, message)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`
        : `INSERT INTO leads (full_name, phone, email, city, service_category, calculator_snapshot, message)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`;

    const result = await db.execute(insertSql, [
      fullName,
      phone,
      email,
      city,
      serviceCategory,
      calculatorSnapshot,
      message,
    ]);

    res.status(201).json({
      id: Number(result.lastInsertRowid),
      message: 'Thank you! Your inquiry has been recorded. Our advisor will reach out shortly.',
    });
  });

  // Public Advisor Application Submission
  app.post('/api/advisors', async (req, res) => {
    const parsed = createAdvisorSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { fullName, phone, email, city, track, experienceYears, currentOccupation, notes } = parsed.data;
    const insertSql =
      db.engine === 'postgres'
        ? `INSERT INTO advisor_applications (full_name, phone, email, city, track, experience_years, current_occupation, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`
        : `INSERT INTO advisor_applications (full_name, phone, email, city, track, experience_years, current_occupation, notes)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`;

    const result = await db.execute(insertSql, [
      fullName,
      phone,
      email,
      city,
      track,
      experienceYears,
      currentOccupation,
      notes,
    ]);

    res.status(201).json({
      id: Number(result.lastInsertRowid),
      message: `Application received for ${track}. Our team will contact you within 24 hours.`,
    });
  });

  // Admin Login
  app.post('/api/auth/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid email and password are required' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = await db.queryOne<{
      id: number;
      email: string;
      name: string;
      password_hash: string;
      role: string;
    }>('SELECT id, email, name, password_hash, role FROM admin_users WHERE email = $1', [email]);

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const ok = await bcrypt.compare(parsed.data.password, user.password_hash);
    if (!ok) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const payload = { id: user.id, email: user.email, name: user.name, role: user.role };
    const token = signAdminToken(payload);
    res.json({ token, user: payload });
  });

  app.get('/api/auth/me', requireAdmin, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.admin });
  });

  // Admin: List Leads with SQL filtering + GROUP BY summary
  app.get('/api/admin/leads', requireAdmin, async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const service = typeof req.query.service === 'string' ? req.query.service.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (status && status !== 'All') {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }
    if (service && service !== 'All') {
      params.push(service);
      conditions.push(`service_category = $${params.length}`);
    }
    if (search) {
      const pattern = `%${search}%`;
      params.push(pattern);
      const p1 = `$${params.length}`;
      params.push(pattern);
      const p2 = `$${params.length}`;
      params.push(pattern);
      const p3 = `$${params.length}`;
      conditions.push(`(full_name LIKE ${p1} OR phone LIKE ${p2} OR city LIKE ${p3})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const leads = await db.query(
      `SELECT id, full_name, phone, email, city, service_category, calculator_snapshot,
              message, status, admin_notes, created_at, updated_at
       FROM leads ${whereClause} ORDER BY id DESC`,
      params
    );

    const statusCounts = await db.query<{ status: string; count: number | string }>(
      'SELECT status, COUNT(*) AS count FROM leads GROUP BY status'
    );

    res.json({
      leads,
      summary: statusCounts.reduce<Record<string, number>>((acc, row) => {
        acc[row.status] = Number(row.count);
        return acc;
      }, {}),
    });
  });

  app.patch('/api/admin/leads/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid lead ID' });
      return;
    }

    const parsed = updateLeadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload' });
      return;
    }

    const existing = await db.queryOne<{ status: string; admin_notes: string }>(
      'SELECT status, admin_notes FROM leads WHERE id = $1',
      [id]
    );
    if (!existing) {
      res.status(404).json({ error: 'Lead not found' });
      return;
    }

    const nextStatus = parsed.data.status ?? existing.status;
    const nextNotes = parsed.data.adminNotes ?? existing.admin_notes;

    await db.execute(
      `UPDATE leads SET status = $1, admin_notes = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
      [nextStatus, nextNotes, id]
    );

    const updated = await db.queryOne('SELECT * FROM leads WHERE id = $1', [id]);
    res.json({ lead: updated });
  });

  app.delete('/api/admin/leads/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid lead ID' });
      return;
    }
    const result = await db.execute('DELETE FROM leads WHERE id = $1', [id]);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Lead not found' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin: Advisor Applications
  app.get('/api/admin/advisors', requireAdmin, async (_req, res) => {
    const applications = await db.query(
      'SELECT * FROM advisor_applications ORDER BY id DESC'
    );
    res.json({ applications });
  });

  app.patch('/api/admin/advisors/:id', requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid application ID' });
      return;
    }

    const parsed = updateAdvisorSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload' });
      return;
    }

    const existing = await db.queryOne<{ status: string; notes: string }>(
      'SELECT status, notes FROM advisor_applications WHERE id = $1',
      [id]
    );
    if (!existing) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }

    await db.execute(
      'UPDATE advisor_applications SET status = $1, notes = $2 WHERE id = $3',
      [parsed.data.status ?? existing.status, parsed.data.notes ?? existing.notes, id]
    );

    const updated = await db.queryOne('SELECT * FROM advisor_applications WHERE id = $1', [id]);
    res.json({ application: updated });
  });

  // Admin: System Monitoring & Recent API Logs
  app.get('/api/admin/monitoring', requireAdmin, async (_req, res) => {
    const report = await monitor.getReport(db);
    res.json(report);
  });

  // Serve built React app in production
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/^\/(?!api).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return { app, db, monitor };
}

// Start server only when executed directly
const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('index.ts') || process.argv[1].endsWith('index.js'));

if (isDirectRun) {
  const port = Number(process.env.PORT || 5050);
  createApp()
    .then(({ app, db }) => {
      app.listen(port, () => {
        console.log(`Prisha Finserv API running on http://localhost:${port} (db: ${db.engine})`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
