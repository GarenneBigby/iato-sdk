import type { HttpClient } from '../client';
import type {
  CrawlJob, CrawlStartParams, Page, CrawlStats,
  BrokenLink, Redirect, DuplicatesResponse, SeoIssue, PerformanceData,
  PaginationParams, RequestOptions, CompareResult, ExtractedDataResponse,
} from '../types';

export class Crawls {
  constructor(private readonly http: HttpClient) {}

  // ─── Lifecycle ───

  /** Start a new crawl. */
  async start(params: CrawlStartParams, opts?: RequestOptions): Promise<CrawlJob> {
    return this.http.post('/api/crawl/start', params, opts);
  }

  /** List crawl jobs. */
  async list(params?: PaginationParams & { workspace_id?: string; status?: string }, opts?: RequestOptions): Promise<{ jobs: CrawlJob[] }> {
    return this.http.get('/api/crawl/jobs', params as Record<string, unknown>, opts);
  }

  /** Get a crawl job by ID. */
  async get(jobId: string, opts?: RequestOptions): Promise<CrawlJob> {
    return this.http.get(`/api/crawl/jobs/${jobId}`, undefined, opts);
  }

  /** Delete a crawl job. */
  async delete(jobId: string, opts?: RequestOptions): Promise<void> {
    await this.http.delete(`/api/crawl/jobs/${jobId}`, opts);
  }

  /** Batch delete crawl jobs. */
  async batchDelete(jobIds: string[], opts?: RequestOptions): Promise<{ deleted: number }> {
    return this.http.post('/api/crawl/jobs/batch-delete', { job_ids: jobIds }, opts);
  }

  /** Batch export crawl jobs. */
  async batchExport(jobIds: string[], format?: string, opts?: RequestOptions): Promise<unknown> {
    return this.http.post('/api/crawl/jobs/batch-export', { job_ids: jobIds, format }, opts);
  }

  // ─── Pages & Stats ───

  /** List pages for a crawl. */
  async pages(jobId: string, params?: PaginationParams & { status_code?: number; content_type?: string }, opts?: RequestOptions): Promise<{ pages: Page[]; total: number }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/pages`, params as Record<string, unknown>, opts);
  }

  /** Get a single page by ID. */
  async page(jobId: string, pageId: string, opts?: RequestOptions): Promise<Page> {
    return this.http.get(`/api/crawl/jobs/${jobId}/pages/${pageId}`, undefined, opts);
  }

  /** Get crawl statistics. */
  async stats(jobId: string, opts?: RequestOptions): Promise<CrawlStats> {
    return this.http.get(`/api/crawl/jobs/${jobId}/stats`, undefined, opts);
  }

  // ─── Analysis ───

  /** Get broken links. */
  async brokenLinks(jobId: string, opts?: RequestOptions): Promise<{ broken_links: BrokenLink[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/broken-links`, undefined, opts);
  }

  /** Get redirects. */
  async redirects(jobId: string, opts?: RequestOptions): Promise<{ redirects: Redirect[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/redirects`, undefined, opts);
  }

  /** Get duplicate pages. */
  async duplicates(jobId: string, opts?: RequestOptions): Promise<DuplicatesResponse> {
    return this.http.get(`/api/crawl/jobs/${jobId}/duplicates`, undefined, opts);
  }

  /** Get SEO issues. */
  async seoIssues(jobId: string, opts?: RequestOptions): Promise<{ issues: SeoIssue[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/seo-issues`, undefined, opts);
  }

  /** Get performance data. */
  async performance(jobId: string, opts?: RequestOptions): Promise<{ pages: PerformanceData[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/performance`, undefined, opts);
  }

  /** Get resources (JS, CSS, images). */
  async resources(jobId: string, opts?: RequestOptions): Promise<{ resources: unknown[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/resources`, undefined, opts);
  }

  /** Get structured data (JSON-LD, microdata). */
  async structuredData(jobId: string, opts?: RequestOptions): Promise<{ structured_data: unknown[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/structured-data`, undefined, opts);
  }

  /** Get extracted data from custom extraction rules. */
  async extractedData(jobId: string, params?: { field_name?: string; limit?: number; offset?: number }, opts?: RequestOptions): Promise<ExtractedDataResponse> {
    return this.http.get(`/api/crawl/jobs/${jobId}/extracted-data`, params as Record<string, unknown>, opts);
  }

  // ─── Export ───

  /** Export crawl as CSV. */
  async exportCsv(jobId: string, opts?: RequestOptions): Promise<ArrayBuffer> {
    return this.http.getBlob(`/api/crawl/jobs/${jobId}/export/csv`, undefined, opts);
  }

  /** Export crawl as JSON. */
  async exportJson(jobId: string, opts?: RequestOptions): Promise<unknown> {
    return this.http.get(`/api/crawl/jobs/${jobId}/export/json`, undefined, opts);
  }

  /** Export crawl as XML sitemap. */
  async exportSitemap(jobId: string, opts?: RequestOptions): Promise<ArrayBuffer> {
    return this.http.getBlob(`/api/crawl/jobs/${jobId}/export/sitemap`, undefined, opts);
  }

  // ─── Compare ───

  /** Compare two crawl jobs. */
  async compare(jobIdOld: string, jobIdNew: string, opts?: RequestOptions): Promise<CompareResult> {
    return this.http.post('/api/compare', { job_id_old: jobIdOld, job_id_new: jobIdNew }, opts);
  }

  // ─── Polling Helper ───

  /**
   * Wait for a crawl to complete by polling.
   * @param jobId - Crawl job ID
   * @param intervalMs - Polling interval (default 5000ms)
   * @param timeoutMs - Maximum wait time (default 600000ms / 10 min)
   */
  async waitForCompletion(jobId: string, intervalMs = 5000, timeoutMs = 600_000): Promise<CrawlJob> {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const job = await this.get(jobId);
      if (job.status === 'completed' || job.status === 'failed' || job.status === 'cancelled') {
        return job;
      }
      await new Promise(r => setTimeout(r, intervalMs));
    }
    throw new Error(`Crawl ${jobId} did not complete within ${timeoutMs / 1000}s`);
  }
}
