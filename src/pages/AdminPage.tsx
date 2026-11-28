import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Download,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import {
  api,
  getStoredToken,
  setStoredToken,
  type AdvisorRecord,
  type LeadRecord,
  type MonitoringReport,
} from '../services/api';

type AdminTab = 'leads' | 'advisors' | 'monitoring';

const LEAD_STATUSES = ['All', 'New', 'Contacted', 'Qualified', 'Closed'] as const;
const SERVICES_FILTER = [
  'All',
  'Mutual Funds',
  'Life Insurance',
  'Health Insurance',
  'General Insurance',
  'Fixed Deposits & Bonds',
  'Financial Planning',
  'General Inquiry',
] as const;

export function AdminPage() {
  const [tokenChecked, setTokenChecked] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [loginEmail, setLoginEmail] = useState('admin@prishafinserv.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('leads');
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [advisors, setAdvisors] = useState<AdvisorRecord[]>([]);
  const [monitoring, setMonitoring] = useState<MonitoringReport | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  const [statusFilter, setStatusFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    try {
      const [leadsRes, advisorsRes, monitorRes] = await Promise.all([
        api.getLeads({ status: statusFilter, service: serviceFilter, search: searchQuery }),
        api.getAdvisors(),
        api.getMonitoring(),
      ]);
      setLeads(leadsRes.leads);
      setSummary(leadsRes.summary);
      setAdvisors(advisorsRes.applications);
      setMonitoring(monitorRes);
    } catch {
      // If token expired, force re-login
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoadingData(false);
    }
  }, [statusFilter, serviceFilter, searchQuery]);

  useEffect(() => {
    const existing = getStoredToken();
    if (!existing) {
      setTokenChecked(true);
      return;
    }
    api
      .getMe()
      .then((res) => {
        setUser(res.user);
        setTokenChecked(true);
      })
      .catch(() => {
        setStoredToken(null);
        setTokenChecked(true);
      });
  }, []);

  useEffect(() => {
    if (user) {
      loadDashboard();
    }
  }, [user, loadDashboard]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await api.login(loginEmail, loginPassword);
      setStoredToken(res.token);
      setUser(res.user);
      setLoginPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  }

  function handleLogout() {
    setStoredToken(null);
    setUser(null);
  }

  async function handleLeadUpdate(id: number, status: string, adminNotes: string) {
    await api.updateLead(id, { status, adminNotes });
    await loadDashboard();
  }

  async function handleDeleteLead(id: number) {
    await api.deleteLead(id);
    await loadDashboard();
  }

  async function handleAdvisorStatus(id: number, status: string) {
    await api.updateAdvisor(id, { status });
    await loadDashboard();
  }

  function exportCsv() {
    const headers = ['ID', 'Name', 'Phone', 'Email', 'City', 'Service', 'Status', 'Message', 'Notes', 'Created'];
    const rows = leads.map((l) => [
      l.id,
      l.full_name,
      l.phone,
      l.email,
      l.city,
      l.service_category,
      l.status,
      (l.message || '').replaceAll('"', '""'),
      (l.admin_notes || '').replaceAll('"', '""'),
      l.created_at,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prisha-finserv-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!tokenChecked) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-blue-700" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <h1 className="text-2xl font-extrabold text-slate-900">Advisor CRM Login</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sign in to manage client inquiries, advisor applications, and API health logs.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {loginError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {loginError}
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your admin password"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
            >
              {loggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalLeads = Object.values(summary).reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Prisha Finserv Advisor CRM</h1>
          <p className="text-sm text-slate-600">
            Signed in as <strong>{user.name}</strong> ({user.email})
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* Pipeline Summary Cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[
          { label: 'Total Leads', value: totalLeads, color: 'bg-slate-900 text-white' },
          { label: 'New', value: summary.New ?? 0, color: 'bg-blue-50 text-blue-900 border-blue-200' },
          {
            label: 'Contacted',
            value: summary.Contacted ?? 0,
            color: 'bg-amber-50 text-amber-900 border-amber-200',
          },
          {
            label: 'Qualified',
            value: summary.Qualified ?? 0,
            color: 'bg-emerald-50 text-emerald-900 border-emerald-200',
          },
          { label: 'Closed', value: summary.Closed ?? 0, color: 'bg-slate-100 text-slate-800' },
        ].map((card) => (
          <div key={card.label} className={`rounded-xl border p-4 ${card.color}`}>
            <p className="text-xs font-semibold uppercase opacity-80">{card.label}</p>
            <p className="mt-1 text-2xl font-extrabold">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab('leads')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === 'leads' ? 'bg-blue-700 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Users className="h-4 w-4" /> Client Leads ({leads.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('advisors')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === 'advisors'
              ? 'bg-blue-700 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <ShieldAlert className="h-4 w-4" /> Advisor Applications ({advisors.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('monitoring')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === 'monitoring'
              ? 'bg-blue-700 text-white'
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          <Activity className="h-4 w-4" /> System Health & Logs
        </button>
      </div>

      {tab === 'leads' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, city..."
                  className="rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    Status: {s}
                  </option>
                ))}
              </select>

              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {SERVICES_FILTER.map((s) => (
                  <option key={s} value={s}>
                    Service: {s}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {leads.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No leads match your current filter.
              </div>
            ) : (
              leads.map((lead) => (
                <LeadCard
                  key={lead.id}
                  lead={lead}
                  onSave={handleLeadUpdate}
                  onDelete={handleDeleteLead}
                />
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'advisors' && (
        <div className="mt-6 space-y-4">
          {advisors.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No advisor applications yet.
            </div>
          ) : (
            advisors.map((adv) => (
              <div key={adv.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="inline-block rounded bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      {adv.track}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">{adv.full_name}</h3>
                    <p className="text-sm text-slate-600">
                      {adv.phone} {adv.email ? `• ${adv.email}` : ''} • {adv.city}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Experience: {adv.experience_years} yrs • Occupation:{' '}
                      {adv.current_occupation || 'Not specified'}
                    </p>
                    {adv.notes && <p className="mt-2 text-sm text-slate-700">Notes: {adv.notes}</p>}
                  </div>
                  <select
                    value={adv.status}
                    onChange={(e) => handleAdvisorStatus(adv.id, e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Onboarded">Onboarded</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'monitoring' && monitoring && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Service Status</p>
              <p className="mt-1 text-xl font-extrabold text-emerald-600">
                {monitoring.status.toUpperCase()}
              </p>
              <p className="mt-1 text-xs text-slate-500">Uptime: {monitoring.uptimeSeconds}s</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Database Engine</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900">
                {monitoring.database.engine.toUpperCase()}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Ping: {monitoring.database.latencyMs} ms
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">API Requests</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900">
                {monitoring.metrics.totalRequests}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Avg Latency: {monitoring.metrics.avgLatencyMs} ms
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Errors (4xx / 5xx)</p>
              <p className="mt-1 text-xl font-extrabold text-slate-900">
                {monitoring.metrics.clientErrors4xx} / {monitoring.metrics.serverErrors5xx}
              </p>
              <p className="mt-1 text-xs text-slate-500">Live in-memory counter</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="text-sm font-bold text-slate-900">Recent API Request Logs</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5">Timestamp</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5">Path</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {monitoring.recentLogs.map((log, idx) => (
                    <tr key={`${log.timestamp}-${idx}`}>
                      <td className="px-4 py-2 text-slate-500">{log.timestamp}</td>
                      <td className="px-4 py-2 font-semibold text-slate-900">{log.method}</td>
                      <td className="px-4 py-2 font-mono text-slate-700">{log.path}</td>
                      <td className="px-4 py-2">
                        <span
                          className={`rounded px-2 py-0.5 font-semibold ${
                            log.statusCode >= 500
                              ? 'bg-red-100 text-red-700'
                              : log.statusCode >= 400
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {log.statusCode}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-slate-600">{log.durationMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LeadCard({
  lead,
  onSave,
  onDelete,
}: {
  lead: LeadRecord;
  onSave: (id: number, status: string, adminNotes: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}) {
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.admin_notes || '');
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await onSave(lead.id, status, notes);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              {lead.service_category}
            </span>
            <span className="text-xs text-slate-400">#{lead.id}</span>
          </div>
          <h3 className="mt-2 text-lg font-bold text-slate-900">{lead.full_name}</h3>
          <p className="text-sm text-slate-600">
            {lead.phone} {lead.email ? `• ${lead.email}` : ''} • {lead.city}
          </p>
          {lead.message && <p className="mt-2 text-sm text-slate-700">{lead.message}</p>}
          {lead.calculator_snapshot && (
            <p className="mt-2 rounded-lg bg-slate-50 px-3 py-1.5 font-mono text-xs text-slate-700">
              Calc: {lead.calculator_snapshot}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as LeadRecord['status'])}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium"
          >
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Qualified">Qualified</option>
            <option value="Closed">Closed</option>
          </select>
          <button
            type="button"
            onClick={() => onDelete(lead.id)}
            title="Delete lead"
            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add follow-up notes..."
          className="min-w-[220px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="button"
          disabled={saving}
          onClick={save}
          className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Update'}
        </button>
      </div>
    </div>
  );
}
