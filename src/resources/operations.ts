import type { HttpClient } from '../client';
import type {
  Schedule, Report, Webhook, Credential, ExtractionRule, FormAuth,
  ApiKey, UserProfile, Quota, HealthStatus, OrgMember, Invitation,
  RequestOptions, CrawlSettings,
} from '../types';

export class Schedules {
  constructor(private readonly http: HttpClient) {}

  async list(opts?: RequestOptions): Promise<{ schedules: Schedule[] }> {
    return this.http.get('/api/schedules', undefined, opts);
  }

  async create(data: { name: string; url: string; frequency: string; workspace_id: string; schedule_time?: string; settings?: CrawlSettings }, opts?: RequestOptions): Promise<Schedule> {
    return this.http.post('/api/schedules', data, opts);
  }

  async update(scheduleId: string, data: Partial<Schedule>, opts?: RequestOptions): Promise<Schedule> {
    return this.http.put(`/api/schedules/${scheduleId}`, data, opts);
  }

  async delete(scheduleId: string, opts?: RequestOptions): Promise<void> {
    await this.http.delete(`/api/schedules/${scheduleId}`, opts);
  }

  /** Trigger an immediate run. */
  async run(scheduleId: string, opts?: RequestOptions): Promise<{ job_id: string }> {
    return this.http.post(`/api/schedules/${scheduleId}/run`, undefined, opts);
  }
}

export class Reports {
  constructor(private readonly http: HttpClient) {}

  async list(opts?: RequestOptions): Promise<{ reports: Report[] }> {
    return this.http.get('/api/reports', undefined, opts);
  }

  async generate(data: { job_id: string; type?: string }, opts?: RequestOptions): Promise<Report> {
    return this.http.post('/api/reports/generate', data, opts);
  }

  async download(reportId: string, opts?: RequestOptions): Promise<ArrayBuffer> {
    return this.http.getBlob(`/api/reports/${reportId}/download`, undefined, opts);
  }
}

export class Webhooks {
  constructor(private readonly http: HttpClient) {}

  async list(opts?: RequestOptions): Promise<{ webhooks: Webhook[] }> {
    return this.http.get('/api/webhooks', undefined, opts);
  }

  async create(data: { url: string; events: string[]; secret?: string }, opts?: RequestOptions): Promise<Webhook> {
    return this.http.post('/api/webhooks', data, opts);
  }

  async delete(webhookId: string, opts?: RequestOptions): Promise<void> {
    await this.http.delete(`/api/webhooks/${webhookId}`, opts);
  }

  async test(webhookId: string, opts?: RequestOptions): Promise<{ success: boolean; status_code: number }> {
    return this.http.post(`/api/webhooks/${webhookId}/test`, undefined, opts);
  }

  /**
   * Verify a webhook signature.
   * @param payload - Raw request body string
   * @param signature - Value of the X-IATO-Signature header
   * @param secret - Webhook secret
   */
  async verifySignature(payload: string, signature: string, secret: string): Promise<boolean> {
    // Uses Web Crypto API (available in Node 18+ and all browsers)
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw', encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
    const expected = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
    return expected === signature;
  }
}

export class Credentials {
  constructor(private readonly http: HttpClient) {}

  async list(opts?: RequestOptions): Promise<{ credentials: Credential[] }> {
    return this.http.get('/api/credentials', undefined, opts);
  }

  async create(data: { name: string; type: string; username: string; password: string }, opts?: RequestOptions): Promise<Credential> {
    return this.http.post('/api/credentials', data, opts);
  }
}

export class ExtractionRules {
  constructor(private readonly http: HttpClient) {}

  async list(opts?: RequestOptions): Promise<{ rules: ExtractionRule[] }> {
    return this.http.get('/api/extraction-rules', undefined, opts);
  }

  async get(ruleId: number, opts?: RequestOptions): Promise<ExtractionRule> {
    return this.http.get(`/api/extraction-rules/${ruleId}`, undefined, opts);
  }

  async create(data: {
    name: string;
    rule_type: 'xpath' | 'css' | 'regex';
    selector: string;
    target?: 'text' | 'html' | 'attribute' | 'count';
    description?: string;
    target_attribute?: string;
    regex_group?: number;
    required?: boolean;
    default_value?: string;
    match_all?: boolean;
  }, opts?: RequestOptions): Promise<ExtractionRule> {
    return this.http.post('/api/extraction-rules', data, opts);
  }

  async update(ruleId: number, data: Partial<Omit<ExtractionRule, 'id' | 'created_at' | 'updated_at'>>, opts?: RequestOptions): Promise<ExtractionRule> {
    return this.http.put(`/api/extraction-rules/${ruleId}`, data, opts);
  }

  async delete(ruleId: number, opts?: RequestOptions): Promise<void> {
    await this.http.delete(`/api/extraction-rules/${ruleId}`, opts);
  }

  async test(data: {
    url: string;
    rule: {
      rule_type: 'xpath' | 'css' | 'regex';
      selector: string;
      target?: 'text' | 'html' | 'attribute' | 'count';
      target_attribute?: string;
      regex_group?: number;
    };
  }, opts?: RequestOptions): Promise<{ status: string; url: string; results: unknown[]; count: number }> {
    return this.http.post('/api/extraction-rules/test', data, opts);
  }
}

export class FormAuths {
  constructor(private readonly http: HttpClient) {}

  async list(opts?: RequestOptions): Promise<{ form_auths: FormAuth[] }> {
    return this.http.get('/api/form-auth', undefined, opts);
  }

  async create(data: { name: string; login_url: string; username: string; password: string; username_field?: string; password_field?: string; submit_selector?: string }, opts?: RequestOptions): Promise<FormAuth> {
    return this.http.post('/api/form-auth', data, opts);
  }
}

export class Auth {
  constructor(private readonly http: HttpClient) {}

  /** Get current user profile. */
  async me(opts?: RequestOptions): Promise<{ user: UserProfile }> {
    return this.http.get('/api/auth/me', undefined, opts);
  }

  /** List API keys. */
  async apiKeys(opts?: RequestOptions): Promise<{ api_keys: ApiKey[] }> {
    return this.http.get('/api/auth/api-keys', undefined, opts);
  }

  /** Create an API key. */
  async createApiKey(data: { name: string }, opts?: RequestOptions): Promise<ApiKey & { key: string }> {
    return this.http.post('/api/auth/api-keys', data, opts);
  }

  /** Delete an API key. */
  async deleteApiKey(keyId: string, opts?: RequestOptions): Promise<void> {
    await this.http.delete(`/api/auth/api-keys/${keyId}`, opts);
  }
}

export class Users {
  constructor(private readonly http: HttpClient) {}

  /** Get user quota. */
  async quota(opts?: RequestOptions): Promise<Quota> {
    return this.http.get('/api/user/quota', undefined, opts);
  }

  /** Get user preferences. */
  async preferences(opts?: RequestOptions): Promise<Record<string, unknown>> {
    return this.http.get('/api/user/preferences', undefined, opts);
  }

  /** Update user preferences. */
  async updatePreferences(data: Record<string, unknown>, opts?: RequestOptions): Promise<Record<string, unknown>> {
    return this.http.post('/api/user/preferences', data, opts);
  }
}

export class Organization {
  constructor(private readonly http: HttpClient) {}

  /** List organization members. */
  async members(opts?: RequestOptions): Promise<{ users: OrgMember[] }> {
    return this.http.get('/api/org/users', undefined, opts);
  }

  /** Invite a user to the organization. */
  async invite(data: { email: string; role?: string }, opts?: RequestOptions): Promise<{ invitation: Invitation }> {
    return this.http.post('/api/org/users/invite', data, opts);
  }

  /** List pending invitations. */
  async invitations(opts?: RequestOptions): Promise<{ invitations: Invitation[] }> {
    return this.http.get('/api/org/invitations', undefined, opts);
  }
}

export class Health {
  constructor(private readonly http: HttpClient) {}

  /** Basic health check. */
  async check(opts?: RequestOptions): Promise<HealthStatus> {
    return this.http.get('/api/health', undefined, opts);
  }

  /** Detailed health check. */
  async detailed(opts?: RequestOptions): Promise<HealthStatus & { database: string; redis: string }> {
    return this.http.get('/api/health/detailed', undefined, opts);
  }

  /** Get API manifest (version, endpoints). */
  async manifest(opts?: RequestOptions): Promise<unknown> {
    return this.http.get('/api/manifest', undefined, opts);
  }
}
