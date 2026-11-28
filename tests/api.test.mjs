import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
process.env.ADMIN_EMAIL = 'admin@prishafinserv.com';
process.env.ADMIN_PASSWORD = 'test-admin-password';

const { createApp } = await import('../dist-server/index.js');

test('Prisha Finserv API end-to-end flow', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prisha-test-'));
  const dbPath = path.join(tmpDir, 'test.db');

  const { app, db } = await createApp({ dbPath, databaseUrl: '' });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthBody = await healthRes.json();
    assert.equal(healthBody.status, 'ok');
    assert.equal(healthBody.database.engine, 'sqlite');
    assert.equal(healthBody.database.ok, true);

    // 2. Reject invalid lead phone
    const badLeadRes = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test User',
        phone: '12345',
        serviceCategory: 'Mutual Funds',
      }),
    });
    assert.equal(badLeadRes.status, 400);

    // 3. Create valid lead with calculator snapshot
    const createLeadRes = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Aarav Mehta',
        phone: '9820112233',
        email: 'aarav@example.com',
        city: 'Kalyan West',
        serviceCategory: 'Mutual Funds',
        calculatorSnapshot: 'SIP: ₹10,000/mo for 15 yrs @ 12%',
        message: 'Looking for child education SIP plan',
      }),
    });
    assert.equal(createLeadRes.status, 201);
    const createdLead = await createLeadRes.json();
    assert.ok(createdLead.id > 0);

    // 4. Create advisor application
    const advisorRes = await fetch(`${baseUrl}/api/advisors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Rohan Joshi',
        phone: '9867112233',
        city: 'Thane',
        track: 'POSP Advisor',
        experienceYears: 2,
        currentOccupation: 'Sales Executive',
      }),
    });
    assert.equal(advisorRes.status, 201);

    // 5. Protected endpoint rejects unauthenticated requests
    const unauthRes = await fetch(`${baseUrl}/api/admin/leads`);
    assert.equal(unauthRes.status, 401);

    // 6. Admin login
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@prishafinserv.com',
        password: 'test-admin-password',
      }),
    });
    assert.equal(loginRes.status, 200);
    const { token } = await loginRes.json();
    assert.ok(token);

    // 7. Admin fetch & filter leads
    const leadsRes = await fetch(`${baseUrl}/api/admin/leads?status=New`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(leadsRes.status, 200);
    const leadsBody = await leadsRes.json();
    assert.equal(leadsBody.leads.length, 1);
    assert.equal(leadsBody.leads[0].full_name, 'Aarav Mehta');
    assert.equal(leadsBody.summary.New, 1);

    // 8. Admin update lead status & notes
    const patchRes = await fetch(`${baseUrl}/api/admin/leads/${createdLead.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: 'Qualified', adminNotes: 'Call scheduled tomorrow 5 PM' }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.lead.status, 'Qualified');

    // 9. Admin monitoring report
    const monRes = await fetch(`${baseUrl}/api/admin/monitoring`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(monRes.status, 200);
    const monBody = await monRes.json();
    assert.equal(monBody.status, 'ok');
    assert.ok(monBody.metrics.totalRequests >= 7);
    assert.ok(Array.isArray(monBody.recentLogs));
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
