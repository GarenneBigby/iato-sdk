import {
  IATOConfig,
  IATOError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
  RequestOptions,
} from './types';

export class HttpClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly timeout: number;
  private readonly maxRetries: number;
  private readonly retryDelay: number;

  constructor(config: IATOConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = (config.baseUrl || 'https://iato.ai').replace(/\/+$/, '');
    this.timeout = config.timeout ?? 30_000;
    this.maxRetries = config.maxRetries ?? 2;
    this.retryDelay = config.retryDelay ?? 1000;
  }

  async get<T>(path: string, params?: Record<string, unknown>, opts?: RequestOptions): Promise<T> {
    const url = this.buildUrl(path, params);
    return this.request<T>('GET', url, undefined, opts);
  }

  async post<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.request<T>('POST', this.buildUrl(path), body, opts);
  }

  async put<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.request<T>('PUT', this.buildUrl(path), body, opts);
  }

  async patch<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T> {
    return this.request<T>('PATCH', this.buildUrl(path), body, opts);
  }

  async delete<T>(path: string, opts?: RequestOptions): Promise<T> {
    return this.request<T>('DELETE', this.buildUrl(path), undefined, opts);
  }

  async getBlob(path: string, params?: Record<string, unknown>, opts?: RequestOptions): Promise<ArrayBuffer> {
    const url = this.buildUrl(path, params);
    const response = await this.rawRequest('GET', url, undefined, opts);
    return response.arrayBuffer();
  }

  private buildUrl(path: string, params?: Record<string, unknown>): string {
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url.toString();
  }

  private async request<T>(
    method: string,
    url: string,
    body?: unknown,
    opts?: RequestOptions
  ): Promise<T> {
    const response = await this.rawRequest(method, url, body, opts);
    const text = await response.text();
    if (!text) return {} as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      return text as unknown as T;
    }
  }

  private async rawRequest(
    method: string,
    url: string,
    body?: unknown,
    opts?: RequestOptions
  ): Promise<Response> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      if (attempt > 0) {
        const delay = this.retryDelay * Math.pow(2, attempt - 1);
        await this.sleep(delay);
      }

      try {
        const controller = new AbortController();
        const timeout = opts?.timeout ?? this.timeout;
        const timer = setTimeout(() => controller.abort(), timeout);

        const headers: Record<string, string> = {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': '@iato/sdk/1.0.0',
          ...opts?.headers,
        };

        const response = await fetch(url, {
          method,
          headers,
          body: body ? JSON.stringify(body) : undefined,
          signal: opts?.signal ?? controller.signal,
        });

        clearTimeout(timer);

        if (response.ok) return response;

        const error = await this.parseError(response);

        // Don't retry client errors (except 429)
        if (response.status < 500 && response.status !== 429) {
          throw error;
        }

        // Retry on 429 with server-specified delay
        if (response.status === 429) {
          const retryAfter = parseInt(response.headers.get('retry-after') || '5', 10);
          if (attempt < this.maxRetries) {
            await this.sleep(retryAfter * 1000);
            continue;
          }
          throw error;
        }

        lastError = error;
      } catch (e) {
        if (e instanceof IATOError) throw e;
        if (e instanceof DOMException && e.name === 'AbortError') {
          lastError = new IATOError('Request timed out', 408, 'timeout');
          if (attempt >= this.maxRetries) throw lastError;
          continue;
        }
        lastError = e instanceof Error ? e : new Error(String(e));
        if (attempt >= this.maxRetries) throw lastError;
      }
    }

    throw lastError || new Error('Request failed');
  }

  private async parseError(response: Response): Promise<IATOError> {
    let body: Record<string, unknown> = {};
    try {
      body = await response.json();
    } catch {
      // Non-JSON error response
    }

    const message = (body.detail || body.error || body.message || response.statusText) as string;

    switch (response.status) {
      case 401:
        return new AuthenticationError(message);
      case 404:
        return new NotFoundError(message);
      case 422:
        return new ValidationError(message, body.errors || body.detail);
      case 429: {
        const retryAfter = parseInt(response.headers.get('retry-after') || '60', 10);
        return new RateLimitError(retryAfter);
      }
      default:
        return new IATOError(message, response.status, 'api_error', body);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
