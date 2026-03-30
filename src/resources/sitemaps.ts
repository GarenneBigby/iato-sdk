import type { HttpClient } from '../client';
import type { Sitemap, SitemapNode, AIPlan, Conversation, RedirectMapEntry, RedirectMapSummary, RequestOptions } from '../types';

export class Sitemaps {
  constructor(private readonly http: HttpClient) {}

  // ─── Sitemaps CRUD ───

  /** List sitemaps. */
  async list(params?: { workspace_id?: string; job_id?: string }, opts?: RequestOptions): Promise<{ sitemaps: Sitemap[] }> {
    return this.http.get('/api/sitemaps', params as Record<string, unknown>, opts);
  }

  /** Create a sitemap from a crawl job. */
  async create(data: { job_id: string; name?: string }, opts?: RequestOptions): Promise<Sitemap> {
    return this.http.post('/api/sitemaps', data, opts);
  }

  /** Get a sitemap by ID. */
  async get(sitemapId: string, opts?: RequestOptions): Promise<Sitemap> {
    return this.http.get(`/api/sitemaps/${sitemapId}`, undefined, opts);
  }

  /** Update a sitemap. */
  async update(sitemapId: string, data: Partial<Pick<Sitemap, 'name'>>, opts?: RequestOptions): Promise<Sitemap> {
    return this.http.put(`/api/sitemaps/${sitemapId}`, data, opts);
  }

  // ─── Nodes ───

  /** List nodes in a sitemap. */
  async nodes(sitemapId: string, opts?: RequestOptions): Promise<{ nodes: SitemapNode[] }> {
    return this.http.get(`/api/sitemaps/${sitemapId}/nodes`, undefined, opts);
  }

  /** Create a node. */
  async createNode(sitemapId: string, data: Partial<SitemapNode>, opts?: RequestOptions): Promise<SitemapNode> {
    return this.http.post(`/api/sitemaps/${sitemapId}/nodes`, data, opts);
  }

  /** Update a node. */
  async updateNode(sitemapId: string, nodeId: string, data: Partial<SitemapNode>, opts?: RequestOptions): Promise<SitemapNode> {
    return this.http.put(`/api/sitemaps/${sitemapId}/nodes/${nodeId}`, data, opts);
  }

  /** Delete a node. */
  async deleteNode(sitemapId: string, nodeId: string, opts?: RequestOptions): Promise<void> {
    await this.http.delete(`/api/sitemaps/${sitemapId}/nodes/${nodeId}`, opts);
  }

  /** Bulk update node positions. */
  async bulkPosition(sitemapId: string, positions: Array<{ id: string; x: number; y: number }>, opts?: RequestOptions): Promise<void> {
    await this.http.put(`/api/sitemaps/${sitemapId}/nodes/bulk-position`, { positions }, opts);
  }

  // ─── AI Assistant ───

  /** Send a message to the AI assistant. */
  async chat(sitemapId: string, data: { message: string; conversation_id?: string }, opts?: RequestOptions): Promise<{ response: string; plan?: AIPlan; conversation_id: string }> {
    return this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant`, data, opts);
  }

  /** Get AI assistant context for a sitemap. */
  async aiContext(sitemapId: string, opts?: RequestOptions): Promise<unknown> {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/context`, undefined, opts);
  }

  /** List conversations. */
  async conversations(sitemapId: string, opts?: RequestOptions): Promise<{ conversations: Conversation[] }> {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/conversations`, undefined, opts);
  }

  /** Get a conversation. */
  async conversation(sitemapId: string, conversationId: string, opts?: RequestOptions): Promise<Conversation> {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/conversations/${conversationId}`, undefined, opts);
  }

  /** Delete a conversation. */
  async deleteConversation(sitemapId: string, conversationId: string, opts?: RequestOptions): Promise<void> {
    await this.http.delete(`/api/sitemaps/${sitemapId}/ai-assistant/conversations/${conversationId}`, opts);
  }

  // ─── Plans ───

  /** List plans. */
  async plans(sitemapId: string, opts?: RequestOptions): Promise<{ plans: AIPlan[] }> {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/plans`, undefined, opts);
  }

  /** Get a plan. */
  async plan(sitemapId: string, planId: string, opts?: RequestOptions): Promise<AIPlan> {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}`, undefined, opts);
  }

  /** Execute a plan. */
  async executePlan(sitemapId: string, planId: string, opts?: RequestOptions): Promise<{ result: unknown }> {
    return this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}/execute`, undefined, opts);
  }

  /** Reject a plan. */
  async rejectPlan(sitemapId: string, planId: string, opts?: RequestOptions): Promise<void> {
    await this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}/reject`, undefined, opts);
  }

  /** Undo an executed plan. */
  async undoPlan(sitemapId: string, planId: string, opts?: RequestOptions): Promise<void> {
    await this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}/undo`, undefined, opts);
  }

  /** Update plan metadata. */
  async updatePlan(sitemapId: string, planId: string, data: Partial<AIPlan>, opts?: RequestOptions): Promise<AIPlan> {
    return this.http.patch(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}`, data, opts);
  }

  // ─── Quick Actions ───

  /** AI analysis of sitemap structure. */
  async analyze(sitemapId: string, opts?: RequestOptions): Promise<{ analysis: unknown }> {
    return this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/quick-actions/analyze`, undefined, opts);
  }

  /** AI structure suggestions. */
  async suggestStructure(sitemapId: string, opts?: RequestOptions): Promise<{ suggestions: unknown }> {
    return this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/quick-actions/suggest-structure`, undefined, opts);
  }

  // ─── Export ───

  /** Export sitemap as JSON. */
  async exportJson(sitemapId: string, opts?: RequestOptions): Promise<unknown> {
    return this.http.get(`/api/sitemaps/${sitemapId}/export`, { format: 'json' } as Record<string, unknown>, opts);
  }

  /** Export sitemap as CSV. */
  async exportCsv(sitemapId: string, opts?: RequestOptions): Promise<ArrayBuffer> {
    return this.http.getBlob(`/api/sitemaps/${sitemapId}/export`, { format: 'csv' } as Record<string, unknown>, opts);
  }

  /** Export sitemap as HTML. */
  async exportHtml(sitemapId: string, params?: { theme?: string; color?: string }, opts?: RequestOptions): Promise<ArrayBuffer> {
    return this.http.getBlob(`/api/sitemaps/${sitemapId}/export`, { format: 'html', ...params } as Record<string, unknown>, opts);
  }

  /** Export redirect map as CSV. */
  async exportRedirects(sitemapId: string, params?: { redirect_code?: number }, opts?: RequestOptions): Promise<ArrayBuffer> {
    return this.http.getBlob(`/api/sitemaps/${sitemapId}/export`, { format: 'redirects', ...params } as Record<string, unknown>, opts);
  }

  /** Export redirect map as JSON. */
  async exportRedirectsJson(sitemapId: string, params?: { redirect_code?: number }, opts?: RequestOptions): Promise<{ redirects: RedirectMapEntry[]; summary: RedirectMapSummary }> {
    return this.http.get(`/api/sitemaps/${sitemapId}/export`, { format: 'redirects_json', ...params } as Record<string, unknown>, opts);
  }
}
