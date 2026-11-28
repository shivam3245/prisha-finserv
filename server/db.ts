import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

export type DbEngine = 'postgres' | 'sqlite';

export interface DbClient {
  engine: DbEngine;
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  queryOne<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<{ changes: number; lastInsertRowid?: number | bigint }>;
  ping(): Promise<number>;
  close(): Promise<void>;
}

function toSqliteSql(sql: string): string {
  // Convert PostgreSQL $1, $2 placeholders to SQLite ? placeholders
  return sql.replace(/\$\d+/g, '?');
}

function createSqliteClient(dbPath: string): DbClient {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  return {
    engine: 'sqlite',
    async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const stmt = sqlite.prepare(toSqliteSql(sql));
      return stmt.all(...(params as never[])) as T[];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
      const stmt = sqlite.prepare(toSqliteSql(sql));
      const row = stmt.get(...(params as never[])) as T | undefined;
      return row ?? null;
    },
    async execute(sql: string, params: unknown[] = []) {
      const stmt = sqlite.prepare(toSqliteSql(sql));
      const res = stmt.run(...(params as never[]));
      return {
        changes: Number(res.changes),
        lastInsertRowid: res.lastInsertRowid,
      };
    },
    async ping(): Promise<number> {
      const start = performance.now();
      sqlite.prepare('SELECT 1 AS ok').get();
      return Math.round((performance.now() - start) * 100) / 100;
    },
    async close(): Promise<void> {
      sqlite.close();
    },
  };
}

function createPostgresClient(connectionString: string): DbClient {
  const pool = new Pool({
    connectionString,
    ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: false },
  });

  return {
    engine: 'postgres',
    async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const res = await pool.query(sql, params);
      return res.rows as T[];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
      const res = await pool.query(sql, params);
      return (res.rows[0] as T | undefined) ?? null;
    },
    async execute(sql: string, params: unknown[] = []) {
      const res = await pool.query(sql, params);
      return {
        changes: res.rowCount ?? 0,
        lastInsertRowid: res.rows?.[0]?.id as number | undefined,
      };
    },
    async ping(): Promise<number> {
      const start = performance.now();
      await pool.query('SELECT 1');
      return Math.round((performance.now() - start) * 100) / 100;
    },
    async close(): Promise<void> {
      await pool.end();
    },
  };
}

export async function initDatabase(options?: { dbPath?: string; databaseUrl?: string }): Promise<DbClient> {
  const databaseUrl = options?.databaseUrl ?? process.env.DATABASE_URL;
  const dbPath = options?.dbPath ?? path.resolve(process.cwd(), 'data', 'prisha.db');

  const db = databaseUrl ? createPostgresClient(databaseUrl) : createSqliteClient(dbPath);
  const autoId = db.engine === 'postgres' ? 'SERIAL PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
  const timestampDefault = db.engine === 'postgres' ? 'TIMESTAMPTZ DEFAULT NOW()' : 'TEXT DEFAULT CURRENT_TIMESTAMP';

  const statements = [
    `CREATE TABLE IF NOT EXISTS admin_users (
      id ${autoId},
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at ${timestampDefault}
    )`,
    `CREATE TABLE IF NOT EXISTS leads (
      id ${autoId},
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      city TEXT DEFAULT 'Kalyan / Mumbai',
      service_category TEXT NOT NULL,
      calculator_snapshot TEXT DEFAULT '',
      message TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'New',
      admin_notes TEXT DEFAULT '',
      created_at ${timestampDefault},
      updated_at ${timestampDefault}
    )`,
    `CREATE TABLE IF NOT EXISTS advisor_applications (
      id ${autoId},
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      city TEXT NOT NULL,
      track TEXT NOT NULL,
      experience_years INTEGER NOT NULL DEFAULT 0,
      current_occupation TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at ${timestampDefault}
    )`,
  ];

  for (const stmt of statements) {
    await db.execute(stmt);
  }

  await seedInitialData(db);
  return db;
}

async function seedInitialData(db: DbClient): Promise<void> {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@prishafinserv.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error('ADMIN_PASSWORD must be set before starting the server.');
  }

  const existingAdmin = await db.queryOne<{ id: number }>(
    'SELECT id FROM admin_users WHERE email = $1',
    [adminEmail]
  );

  if (!existingAdmin) {
    const hash = await bcrypt.hash(adminPassword, 10);
    await db.execute(
      'INSERT INTO admin_users (email, name, password_hash, role) VALUES ($1, $2, $3, $4)',
      [adminEmail, 'Pannalal Yadav', hash, 'admin']
    );
  }

  const leadCountRow = await db.queryOne<{ count: number | string }>('SELECT COUNT(*) AS count FROM leads');
  if (Number(leadCountRow?.count ?? 0) === 0 && process.env.NODE_ENV !== 'test') {
    const sampleLeads = [
      [
        'Satish Sharma',
        '9820112233',
        'satish.sharma@example.com',
        'Mira Road, Mumbai',
        'Mutual Funds',
        JSON.stringify({ type: 'SIP', monthlyAmount: 10000, years: 15, expectedReturn: 12, estimatedValue: 5045760 }),
        'Looking to start a disciplined monthly SIP for child higher education.',
        'Qualified',
        'Shared FundzBazar onboarding link; follow-up scheduled for Saturday.',
      ],
      [
        'Arvind Kulkarni',
        '9867445566',
        'arvind.k@example.com',
        'Thane West',
        'Health Insurance',
        '',
        'Need family floater health cover of 15L for parents and spouse.',
        'Contacted',
        'Compared Care Supreme and Star Comprehensive options.',
      ],
      [
        'Rajesh Nair',
        '9819334455',
        '',
        'Kalyan West',
        'Financial Planning',
        '',
        'Want a complete portfolio review and term insurance check.',
        'New',
        '',
      ],
    ];

    for (const lead of sampleLeads) {
      await db.execute(
        `INSERT INTO leads (full_name, phone, email, city, service_category, calculator_snapshot, message, status, admin_notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        lead
      );
    }
  }
}
