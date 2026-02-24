import type { HttpClient } from '../client';
import type {
  InventoryItem, InventoryStats, NavigationMenu, NavigationStats,
  TaxonomyTerm, Classification, RequestOptions, PaginationParams,
} from '../types';

export class Inventory {
  constructor(private readonly http: HttpClient) {}

  /** Get content inventory for a crawl. */
  async list(jobId: string, params?: PaginationParams & { content_type?: string }, opts?: RequestOptions): Promise<{ items: InventoryItem[]; total: number }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/inventory`, params as Record<string, unknown>, opts);
  }

  /** Get inventory statistics. */
  async stats(jobId: string, opts?: RequestOptions): Promise<InventoryStats> {
    return this.http.get(`/api/crawl/jobs/${jobId}/inventory/stats`, undefined, opts);
  }

  /** Sync inventory data. */
  async sync(jobId: string, opts?: RequestOptions): Promise<{ synced: number }> {
    return this.http.post(`/api/crawl/jobs/${jobId}/inventory/sync`, undefined, opts);
  }
}

export class Navigation {
  constructor(private readonly http: HttpClient) {}

  /** Get navigation statistics. */
  async stats(jobId: string, opts?: RequestOptions): Promise<NavigationStats> {
    return this.http.get(`/api/crawl/jobs/${jobId}/navigation/stats`, undefined, opts);
  }

  /** Detect navigation menus. */
  async detect(jobId: string, opts?: RequestOptions): Promise<{ menus: NavigationMenu[] }> {
    return this.http.post(`/api/crawl/jobs/${jobId}/navigation/detect`, undefined, opts);
  }

  /** Get detected menus. */
  async menus(jobId: string, opts?: RequestOptions): Promise<{ menus: NavigationMenu[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/navigation/menus`, undefined, opts);
  }

  /** Validate navigation. */
  async validate(jobId: string, opts?: RequestOptions): Promise<{ validation: unknown }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/navigation/validation`, undefined, opts);
  }
}

export class Taxonomy {
  constructor(private readonly http: HttpClient) {}

  // ─── Terms ───

  /** List taxonomy terms. */
  async terms(jobId: string, opts?: RequestOptions): Promise<{ terms: TaxonomyTerm[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/terms`, undefined, opts);
  }

  /** Create taxonomy terms. */
  async createTerms(jobId: string, data: { terms: Array<{ name: string; parent_id?: string }> }, opts?: RequestOptions): Promise<{ terms: TaxonomyTerm[] }> {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/terms`, data, opts);
  }

  /** Validate taxonomy. */
  async validate(jobId: string, opts?: RequestOptions): Promise<{ valid: boolean; errors: unknown[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/validate`, undefined, opts);
  }

  // ─── AI Wizard ───

  /** Phase 1: Extract terms from crawl content. */
  async extractTerms(jobId: string, opts?: RequestOptions): Promise<{ terms: string[]; count: number }> {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/extract-terms`, undefined, opts);
  }

  /** Phase 1b: Import extracted terms. */
  async importExtracted(jobId: string, data: { terms: string[] }, opts?: RequestOptions): Promise<{ imported: number }> {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/import-extracted`, data, opts);
  }

  /** Phase 2: Get AI-suggested hierarchy. */
  async suggestHierarchy(jobId: string, opts?: RequestOptions): Promise<{ hierarchy: TaxonomyTerm[] }> {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/suggest-hierarchy`, undefined, opts);
  }

  /** Phase 2b: Set parent for a term. */
  async setParent(jobId: string, data: { term_id: string; parent_id: string | null }, opts?: RequestOptions): Promise<TaxonomyTerm> {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/set-parent`, data, opts);
  }

  /** Get hierarchy tree. */
  async hierarchyTree(jobId: string, opts?: RequestOptions): Promise<{ tree: TaxonomyTerm[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/ai/hierarchy-tree`, undefined, opts);
  }

  /** Phase 3: Auto-classify pages. */
  async autoClassify(jobId: string, opts?: RequestOptions): Promise<{ classifications: Classification[] }> {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/auto-classify`, undefined, opts);
  }

  /** Phase 4: Get pending classifications for review. */
  async pendingClassifications(jobId: string, opts?: RequestOptions): Promise<{ classifications: Classification[] }> {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/ai/pending-classifications`, undefined, opts);
  }

  /** Review a single classification. */
  async reviewClassification(jobId: string, data: { page_url: string; term_id: string; action: 'approve' | 'reject' }, opts?: RequestOptions): Promise<Classification> {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/review-classification`, data, opts);
  }

  /** Bulk review classifications. */
  async bulkReview(jobId: string, data: { reviews: Array<{ page_url: string; term_id: string; action: 'approve' | 'reject' }> }, opts?: RequestOptions): Promise<{ reviewed: number }> {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/bulk-review`, data, opts);
  }

  // ─── Phase 5: Export ───

  /** Export taxonomy as JSON. */
  async exportJson(jobId: string, opts?: RequestOptions): Promise<unknown> {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/ai/export/json`, undefined, opts);
  }

  /** Export taxonomy as CSV. */
  async exportCsv(jobId: string, opts?: RequestOptions): Promise<ArrayBuffer> {
    return this.http.getBlob(`/api/crawl/jobs/${jobId}/taxonomy/ai/export/csv`, undefined, opts);
  }

  /** Export taxonomy as SKOS. */
  async exportSkos(jobId: string, opts?: RequestOptions): Promise<ArrayBuffer> {
    return this.http.getBlob(`/api/crawl/jobs/${jobId}/taxonomy/ai/export/skos`, undefined, opts);
  }
}
