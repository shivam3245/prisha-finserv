export interface LeadRecord {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  city: string;
  service_category: string;
  calculator_snapshot: string;
  message: string;
  status: 'New' | 'Contacted' | 'Qualified' | 'Closed';
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface AdvisorRecord {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  city: string;
  track: 'Life Insurance Advisor' | 'POSP Advisor';
  experience_years: number;
  current_occupation: string;
  notes: string;
  status: 'Pending' | 'Reviewed' | 'Onboarded' | 'Rejected';
  created_at: string;
}

export interface MonitoringReport {
  status: 'ok' | 'degraded';
  timestamp: string;
  uptimeSeconds: number;
  database: {
    engine: string;
    ok: boolean;
    latencyMs: number;
  };
  metrics: {
    totalRequests: number;
    clientErrors4xx: number;
    serverErrors5xx: number;
    avgLatencyMs: number;
  };
  recentLogs: Array<{
    timestamp: string;
    method: string;
    path: string;
    statusCode: number;
    durationMs: number;
  }>;
}

const TOKEN_KEY = 'prisha_admin_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}, auth = false): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (auth) {
    const token = getStoredToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (data as { error?: string }).error || `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  submitLead(payload: {
    fullName: string;
    phone: string;
    email?: string;
    city?: string;
    serviceCategory: string;
    calculatorSnapshot?: string;
    message?: string;
  }) {
    return request<{ id: number; message: string }>('/api/leads', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  submitAdvisor(payload: {
    fullName: string;
    phone: string;
    email?: string;
    city: string;
    track: 'Life Insurance Advisor' | 'POSP Advisor';
    experienceYears: number;
    currentOccupation?: string;
    notes?: string;
  }) {
    return request<{ id: number; message: string }>('/api/advisors', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(email: string, password: string) {
    return request<{
      token: string;
      user: { id: number; email: string; name: string; role: string };
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  getMe() {
    return request<{ user: { id: number; email: string; name: string; role: string } }>(
      '/api/auth/me',
      {},
      true
    );
  },

  getLeads(filters?: { status?: string; service?: string; search?: string }) {
    const params = new URLSearchParams();
    if (filters?.status && filters.status !== 'All') params.set('status', filters.status);
    if (filters?.service && filters.service !== 'All') params.set('service', filters.service);
    if (filters?.search) params.set('search', filters.search);
    const qs = params.toString();
    return request<{ leads: LeadRecord[]; summary: Record<string, number> }>(
      `/api/admin/leads${qs ? `?${qs}` : ''}`,
      {},
      true
    );
  },

  updateLead(id: number, payload: { status?: string; adminNotes?: string }) {
    return request<{ lead: LeadRecord }>(
      `/api/admin/leads/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      true
    );
  },

  deleteLead(id: number) {
    return request<{ deleted: boolean }>(`/api/admin/leads/${id}`, { method: 'DELETE' }, true);
  },

  getAdvisors() {
    return request<{ applications: AdvisorRecord[] }>('/api/admin/advisors', {}, true);
  },

  updateAdvisor(id: number, payload: { status?: string; notes?: string }) {
    return request<{ application: AdvisorRecord }>(
      `/api/admin/advisors/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      true
    );
  },

  getMonitoring() {
    return request<MonitoringReport>('/api/admin/monitoring', {}, true);
  },
};
