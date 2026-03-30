"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  Auth: () => Auth,
  AuthenticationError: () => AuthenticationError,
  Crawls: () => Crawls,
  Credentials: () => Credentials,
  ExtractionRules: () => ExtractionRules,
  FormAuths: () => FormAuths,
  Health: () => Health,
  HttpClient: () => HttpClient,
  IATO: () => IATO,
  IATOError: () => IATOError,
  Inventory: () => Inventory,
  Navigation: () => Navigation,
  NotFoundError: () => NotFoundError,
  Organization: () => Organization,
  RateLimitError: () => RateLimitError,
  Reports: () => Reports,
  Schedules: () => Schedules,
  Sitemaps: () => Sitemaps,
  Taxonomy: () => Taxonomy,
  Users: () => Users,
  ValidationError: () => ValidationError,
  Webhooks: () => Webhooks,
  Workspaces: () => Workspaces
});
module.exports = __toCommonJS(index_exports);

// src/types.ts
var IATOError = class extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
    this.name = "IATOError";
  }
};
var AuthenticationError = class extends IATOError {
  constructor(message = "Invalid or missing API key") {
    super(message, 401, "authentication_error");
    this.name = "AuthenticationError";
  }
};
var NotFoundError = class extends IATOError {
  constructor(resource) {
    super(`${resource} not found`, 404, "not_found");
    this.name = "NotFoundError";
  }
};
var RateLimitError = class extends IATOError {
  constructor(retryAfter = 60) {
    super(`Rate limit exceeded. Retry after ${retryAfter}s`, 429, "rate_limit");
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
  }
};
var ValidationError = class extends IATOError {
  constructor(message, details) {
    super(message, 422, "validation_error", details);
    this.name = "ValidationError";
  }
};

// src/client.ts
var HttpClient = class {
  constructor(config) {
    this.apiKey = config.apiKey;
    this.baseUrl = (config.baseUrl || "https://iato.ai").replace(/\/+$/, "");
    this.timeout = config.timeout ?? 3e4;
    this.maxRetries = config.maxRetries ?? 2;
    this.retryDelay = config.retryDelay ?? 1e3;
  }
  async get(path, params, opts) {
    const url = this.buildUrl(path, params);
    return this.request("GET", url, void 0, opts);
  }
  async post(path, body, opts) {
    return this.request("POST", this.buildUrl(path), body, opts);
  }
  async put(path, body, opts) {
    return this.request("PUT", this.buildUrl(path), body, opts);
  }
  async patch(path, body, opts) {
    return this.request("PATCH", this.buildUrl(path), body, opts);
  }
  async delete(path, opts) {
    return this.request("DELETE", this.buildUrl(path), void 0, opts);
  }
  async getBlob(path, params, opts) {
    const url = this.buildUrl(path, params);
    const response = await this.rawRequest("GET", url, void 0, opts);
    return response.arrayBuffer();
  }
  buildUrl(path, params) {
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== void 0 && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url.toString();
  }
  async request(method, url, body, opts) {
    const response = await this.rawRequest(method, url, body, opts);
    const text = await response.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  async rawRequest(method, url, body, opts) {
    let lastError;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      if (attempt > 0) {
        const delay = this.retryDelay * Math.pow(2, attempt - 1);
        await this.sleep(delay);
      }
      try {
        const controller = new AbortController();
        const timeout = opts?.timeout ?? this.timeout;
        const timer = setTimeout(() => controller.abort(), timeout);
        const headers = {
          "Authorization": `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "User-Agent": "@iato/sdk/1.0.0",
          ...opts?.headers
        };
        const response = await fetch(url, {
          method,
          headers,
          body: body ? JSON.stringify(body) : void 0,
          signal: opts?.signal ?? controller.signal
        });
        clearTimeout(timer);
        if (response.ok) return response;
        const error = await this.parseError(response);
        if (response.status < 500 && response.status !== 429) {
          throw error;
        }
        if (response.status === 429) {
          const retryAfter = parseInt(response.headers.get("retry-after") || "5", 10);
          if (attempt < this.maxRetries) {
            await this.sleep(retryAfter * 1e3);
            continue;
          }
          throw error;
        }
        lastError = error;
      } catch (e) {
        if (e instanceof IATOError) throw e;
        if (e instanceof DOMException && e.name === "AbortError") {
          lastError = new IATOError("Request timed out", 408, "timeout");
          if (attempt >= this.maxRetries) throw lastError;
          continue;
        }
        lastError = e instanceof Error ? e : new Error(String(e));
        if (attempt >= this.maxRetries) throw lastError;
      }
    }
    throw lastError || new Error("Request failed");
  }
  async parseError(response) {
    let body = {};
    try {
      body = await response.json();
    } catch {
    }
    const message = body.detail || body.error || body.message || response.statusText;
    switch (response.status) {
      case 401:
        return new AuthenticationError(message);
      case 404:
        return new NotFoundError(message);
      case 422:
        return new ValidationError(message, body.errors || body.detail);
      case 429: {
        const retryAfter = parseInt(response.headers.get("retry-after") || "60", 10);
        return new RateLimitError(retryAfter);
      }
      default:
        return new IATOError(message, response.status, "api_error", body);
    }
  }
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
};

// src/resources/workspaces.ts
var Workspaces = class {
  constructor(http) {
    this.http = http;
  }
  /** List all workspaces. */
  async list(params, opts) {
    return this.http.get("/api/workspaces", params, opts);
  }
  /** Create a new workspace. */
  async create(data, opts) {
    return this.http.post("/api/workspaces", data, opts);
  }
  /** Get a workspace by ID. */
  async get(workspaceId, opts) {
    return this.http.get(`/api/workspaces/${workspaceId}`, void 0, opts);
  }
  /** Update a workspace. */
  async update(workspaceId, data, opts) {
    return this.http.put(`/api/workspaces/${workspaceId}`, data, opts);
  }
  /** Delete a workspace. */
  async delete(workspaceId, opts) {
    await this.http.delete(`/api/workspaces/${workspaceId}`, opts);
  }
  /** List workspace members. */
  async members(workspaceId, opts) {
    return this.http.get(`/api/workspaces/${workspaceId}/members`, void 0, opts);
  }
  /** Invite a user to a workspace. */
  async invite(workspaceId, data, opts) {
    return this.http.post(`/api/workspaces/${workspaceId}/invite`, data, opts);
  }
};

// src/resources/crawls.ts
var Crawls = class {
  constructor(http) {
    this.http = http;
  }
  // ─── Lifecycle ───
  /** Start a new crawl. */
  async start(params, opts) {
    return this.http.post("/api/crawl/start", params, opts);
  }
  /** List crawl jobs. */
  async list(params, opts) {
    return this.http.get("/api/crawl/jobs", params, opts);
  }
  /** Get a crawl job by ID. */
  async get(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}`, void 0, opts);
  }
  /** Delete a crawl job. */
  async delete(jobId, opts) {
    await this.http.delete(`/api/crawl/jobs/${jobId}`, opts);
  }
  /** Batch delete crawl jobs. */
  async batchDelete(jobIds, opts) {
    return this.http.post("/api/crawl/jobs/batch-delete", { job_ids: jobIds }, opts);
  }
  /** Batch export crawl jobs. */
  async batchExport(jobIds, format, opts) {
    return this.http.post("/api/crawl/jobs/batch-export", { job_ids: jobIds, format }, opts);
  }
  // ─── Pages & Stats ───
  /** List pages for a crawl. */
  async pages(jobId, params, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/pages`, params, opts);
  }
  /** Get a single page by ID. */
  async page(jobId, pageId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/pages/${pageId}`, void 0, opts);
  }
  /** Get crawl statistics. */
  async stats(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/stats`, void 0, opts);
  }
  // ─── Analysis ───
  /** Get broken links. */
  async brokenLinks(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/broken-links`, void 0, opts);
  }
  /** Get redirects. */
  async redirects(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/redirects`, void 0, opts);
  }
  /** Get duplicate pages. */
  async duplicates(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/duplicates`, void 0, opts);
  }
  /** Get SEO issues. */
  async seoIssues(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/seo-issues`, void 0, opts);
  }
  /** Get performance data. */
  async performance(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/performance`, void 0, opts);
  }
  /** Get resources (JS, CSS, images). */
  async resources(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/resources`, void 0, opts);
  }
  /** Get structured data (JSON-LD, microdata). */
  async structuredData(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/structured-data`, void 0, opts);
  }
  /** Get extracted data from custom extraction rules. */
  async extractedData(jobId, params, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/extracted-data`, params, opts);
  }
  // ─── Export ───
  /** Export crawl as CSV. */
  async exportCsv(jobId, opts) {
    return this.http.getBlob(`/api/crawl/jobs/${jobId}/export/csv`, void 0, opts);
  }
  /** Export crawl as JSON. */
  async exportJson(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/export/json`, void 0, opts);
  }
  /** Export crawl as XML sitemap. */
  async exportSitemap(jobId, opts) {
    return this.http.getBlob(`/api/crawl/jobs/${jobId}/export/sitemap`, void 0, opts);
  }
  // ─── Compare ───
  /** Compare two crawl jobs. */
  async compare(jobIdOld, jobIdNew, opts) {
    return this.http.post("/api/compare", { job_id_old: jobIdOld, job_id_new: jobIdNew }, opts);
  }
  // ─── Polling Helper ───
  /**
   * Wait for a crawl to complete by polling.
   * @param jobId - Crawl job ID
   * @param intervalMs - Polling interval (default 5000ms)
   * @param timeoutMs - Maximum wait time (default 600000ms / 10 min)
   */
  async waitForCompletion(jobId, intervalMs = 5e3, timeoutMs = 6e5) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const job = await this.get(jobId);
      if (job.status === "completed" || job.status === "failed" || job.status === "cancelled") {
        return job;
      }
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    throw new Error(`Crawl ${jobId} did not complete within ${timeoutMs / 1e3}s`);
  }
};

// src/resources/sitemaps.ts
var Sitemaps = class {
  constructor(http) {
    this.http = http;
  }
  // ─── Sitemaps CRUD ───
  /** List sitemaps. */
  async list(params, opts) {
    return this.http.get("/api/sitemaps", params, opts);
  }
  /** Create a sitemap from a crawl job. */
  async create(data, opts) {
    return this.http.post("/api/sitemaps", data, opts);
  }
  /** Get a sitemap by ID. */
  async get(sitemapId, opts) {
    return this.http.get(`/api/sitemaps/${sitemapId}`, void 0, opts);
  }
  /** Update a sitemap. */
  async update(sitemapId, data, opts) {
    return this.http.put(`/api/sitemaps/${sitemapId}`, data, opts);
  }
  // ─── Nodes ───
  /** List nodes in a sitemap. */
  async nodes(sitemapId, opts) {
    return this.http.get(`/api/sitemaps/${sitemapId}/nodes`, void 0, opts);
  }
  /** Create a node. */
  async createNode(sitemapId, data, opts) {
    return this.http.post(`/api/sitemaps/${sitemapId}/nodes`, data, opts);
  }
  /** Update a node. */
  async updateNode(sitemapId, nodeId, data, opts) {
    return this.http.put(`/api/sitemaps/${sitemapId}/nodes/${nodeId}`, data, opts);
  }
  /** Delete a node. */
  async deleteNode(sitemapId, nodeId, opts) {
    await this.http.delete(`/api/sitemaps/${sitemapId}/nodes/${nodeId}`, opts);
  }
  /** Bulk update node positions. */
  async bulkPosition(sitemapId, positions, opts) {
    await this.http.put(`/api/sitemaps/${sitemapId}/nodes/bulk-position`, { positions }, opts);
  }
  // ─── AI Assistant ───
  /** Send a message to the AI assistant. */
  async chat(sitemapId, data, opts) {
    return this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant`, data, opts);
  }
  /** Get AI assistant context for a sitemap. */
  async aiContext(sitemapId, opts) {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/context`, void 0, opts);
  }
  /** List conversations. */
  async conversations(sitemapId, opts) {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/conversations`, void 0, opts);
  }
  /** Get a conversation. */
  async conversation(sitemapId, conversationId, opts) {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/conversations/${conversationId}`, void 0, opts);
  }
  /** Delete a conversation. */
  async deleteConversation(sitemapId, conversationId, opts) {
    await this.http.delete(`/api/sitemaps/${sitemapId}/ai-assistant/conversations/${conversationId}`, opts);
  }
  // ─── Plans ───
  /** List plans. */
  async plans(sitemapId, opts) {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/plans`, void 0, opts);
  }
  /** Get a plan. */
  async plan(sitemapId, planId, opts) {
    return this.http.get(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}`, void 0, opts);
  }
  /** Execute a plan. */
  async executePlan(sitemapId, planId, opts) {
    return this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}/execute`, void 0, opts);
  }
  /** Reject a plan. */
  async rejectPlan(sitemapId, planId, opts) {
    await this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}/reject`, void 0, opts);
  }
  /** Undo an executed plan. */
  async undoPlan(sitemapId, planId, opts) {
    await this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}/undo`, void 0, opts);
  }
  /** Update plan metadata. */
  async updatePlan(sitemapId, planId, data, opts) {
    return this.http.patch(`/api/sitemaps/${sitemapId}/ai-assistant/plans/${planId}`, data, opts);
  }
  // ─── Quick Actions ───
  /** AI analysis of sitemap structure. */
  async analyze(sitemapId, opts) {
    return this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/quick-actions/analyze`, void 0, opts);
  }
  /** AI structure suggestions. */
  async suggestStructure(sitemapId, opts) {
    return this.http.post(`/api/sitemaps/${sitemapId}/ai-assistant/quick-actions/suggest-structure`, void 0, opts);
  }
  // ─── Export ───
  /** Export sitemap as JSON. */
  async exportJson(sitemapId, opts) {
    return this.http.get(`/api/sitemaps/${sitemapId}/export`, { format: "json" }, opts);
  }
  /** Export sitemap as CSV. */
  async exportCsv(sitemapId, opts) {
    return this.http.getBlob(`/api/sitemaps/${sitemapId}/export`, { format: "csv" }, opts);
  }
  /** Export sitemap as HTML. */
  async exportHtml(sitemapId, params, opts) {
    return this.http.getBlob(`/api/sitemaps/${sitemapId}/export`, { format: "html", ...params }, opts);
  }
  /** Export redirect map as CSV. */
  async exportRedirects(sitemapId, params, opts) {
    return this.http.getBlob(`/api/sitemaps/${sitemapId}/export`, { format: "redirects", ...params }, opts);
  }
  /** Export redirect map as JSON. */
  async exportRedirectsJson(sitemapId, params, opts) {
    return this.http.get(`/api/sitemaps/${sitemapId}/export`, { format: "redirects_json", ...params }, opts);
  }
};

// src/resources/content.ts
var Inventory = class {
  constructor(http) {
    this.http = http;
  }
  /** Get content inventory for a crawl. */
  async list(jobId, params, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/inventory`, params, opts);
  }
  /** Get inventory statistics. */
  async stats(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/inventory/stats`, void 0, opts);
  }
  /** Sync inventory data. */
  async sync(jobId, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/inventory/sync`, void 0, opts);
  }
};
var Navigation = class {
  constructor(http) {
    this.http = http;
  }
  /** Get navigation statistics. */
  async stats(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/navigation/stats`, void 0, opts);
  }
  /** Detect navigation menus. */
  async detect(jobId, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/navigation/detect`, void 0, opts);
  }
  /** Get detected menus. */
  async menus(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/navigation/menus`, void 0, opts);
  }
  /** Validate navigation. */
  async validate(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/navigation/validation`, void 0, opts);
  }
};
var Taxonomy = class {
  constructor(http) {
    this.http = http;
  }
  // ─── Terms ───
  /** List taxonomy terms. */
  async terms(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/terms`, void 0, opts);
  }
  /** Create taxonomy terms. */
  async createTerms(jobId, data, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/terms`, data, opts);
  }
  /** Validate taxonomy. */
  async validate(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/validate`, void 0, opts);
  }
  // ─── AI Wizard ───
  /** Phase 1: Extract terms from crawl content. */
  async extractTerms(jobId, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/extract-terms`, void 0, opts);
  }
  /** Phase 1b: Import extracted terms. */
  async importExtracted(jobId, data, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/import-extracted`, data, opts);
  }
  /** Phase 2: Get AI-suggested hierarchy. */
  async suggestHierarchy(jobId, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/suggest-hierarchy`, void 0, opts);
  }
  /** Phase 2b: Set parent for a term. */
  async setParent(jobId, data, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/set-parent`, data, opts);
  }
  /** Get hierarchy tree. */
  async hierarchyTree(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/ai/hierarchy-tree`, void 0, opts);
  }
  /** Phase 3: Auto-classify pages. */
  async autoClassify(jobId, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/auto-classify`, void 0, opts);
  }
  /** Phase 4: Get pending classifications for review. */
  async pendingClassifications(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/ai/pending-classifications`, void 0, opts);
  }
  /** Review a single classification. */
  async reviewClassification(jobId, data, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/review-classification`, data, opts);
  }
  /** Bulk review classifications. */
  async bulkReview(jobId, data, opts) {
    return this.http.post(`/api/crawl/jobs/${jobId}/taxonomy/ai/bulk-review`, data, opts);
  }
  // ─── Phase 5: Export ───
  /** Export taxonomy as JSON. */
  async exportJson(jobId, opts) {
    return this.http.get(`/api/crawl/jobs/${jobId}/taxonomy/ai/export/json`, void 0, opts);
  }
  /** Export taxonomy as CSV. */
  async exportCsv(jobId, opts) {
    return this.http.getBlob(`/api/crawl/jobs/${jobId}/taxonomy/ai/export/csv`, void 0, opts);
  }
  /** Export taxonomy as SKOS. */
  async exportSkos(jobId, opts) {
    return this.http.getBlob(`/api/crawl/jobs/${jobId}/taxonomy/ai/export/skos`, void 0, opts);
  }
};

// src/resources/operations.ts
var Schedules = class {
  constructor(http) {
    this.http = http;
  }
  async list(opts) {
    return this.http.get("/api/schedules", void 0, opts);
  }
  async create(data, opts) {
    return this.http.post("/api/schedules", data, opts);
  }
  async update(scheduleId, data, opts) {
    return this.http.put(`/api/schedules/${scheduleId}`, data, opts);
  }
  async delete(scheduleId, opts) {
    await this.http.delete(`/api/schedules/${scheduleId}`, opts);
  }
  /** Trigger an immediate run. */
  async run(scheduleId, opts) {
    return this.http.post(`/api/schedules/${scheduleId}/run`, void 0, opts);
  }
};
var Reports = class {
  constructor(http) {
    this.http = http;
  }
  async list(opts) {
    return this.http.get("/api/reports", void 0, opts);
  }
  async generate(data, opts) {
    return this.http.post("/api/reports/generate", data, opts);
  }
  async download(reportId, opts) {
    return this.http.getBlob(`/api/reports/${reportId}/download`, void 0, opts);
  }
};
var Webhooks = class {
  constructor(http) {
    this.http = http;
  }
  async list(opts) {
    return this.http.get("/api/webhooks", void 0, opts);
  }
  async create(data, opts) {
    return this.http.post("/api/webhooks", data, opts);
  }
  async delete(webhookId, opts) {
    await this.http.delete(`/api/webhooks/${webhookId}`, opts);
  }
  async test(webhookId, opts) {
    return this.http.post(`/api/webhooks/${webhookId}/test`, void 0, opts);
  }
  /**
   * Verify a webhook signature.
   * @param payload - Raw request body string
   * @param signature - Value of the X-IATO-Signature header
   * @param secret - Webhook secret
   */
  async verifySignature(payload, signature, secret) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
    const expected = Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
    return expected === signature;
  }
};
var Credentials = class {
  constructor(http) {
    this.http = http;
  }
  async list(opts) {
    return this.http.get("/api/credentials", void 0, opts);
  }
  async create(data, opts) {
    return this.http.post("/api/credentials", data, opts);
  }
};
var ExtractionRules = class {
  constructor(http) {
    this.http = http;
  }
  async list(opts) {
    return this.http.get("/api/extraction-rules", void 0, opts);
  }
  async get(ruleId, opts) {
    return this.http.get(`/api/extraction-rules/${ruleId}`, void 0, opts);
  }
  async create(data, opts) {
    return this.http.post("/api/extraction-rules", data, opts);
  }
  async update(ruleId, data, opts) {
    return this.http.put(`/api/extraction-rules/${ruleId}`, data, opts);
  }
  async delete(ruleId, opts) {
    await this.http.delete(`/api/extraction-rules/${ruleId}`, opts);
  }
  async test(data, opts) {
    return this.http.post("/api/extraction-rules/test", data, opts);
  }
};
var FormAuths = class {
  constructor(http) {
    this.http = http;
  }
  async list(opts) {
    return this.http.get("/api/form-auth", void 0, opts);
  }
  async create(data, opts) {
    return this.http.post("/api/form-auth", data, opts);
  }
};
var Auth = class {
  constructor(http) {
    this.http = http;
  }
  /** Get current user profile. */
  async me(opts) {
    return this.http.get("/api/auth/me", void 0, opts);
  }
  /** List API keys. */
  async apiKeys(opts) {
    return this.http.get("/api/auth/api-keys", void 0, opts);
  }
  /** Create an API key. */
  async createApiKey(data, opts) {
    return this.http.post("/api/auth/api-keys", data, opts);
  }
  /** Delete an API key. */
  async deleteApiKey(keyId, opts) {
    await this.http.delete(`/api/auth/api-keys/${keyId}`, opts);
  }
};
var Users = class {
  constructor(http) {
    this.http = http;
  }
  /** Get user quota. */
  async quota(opts) {
    return this.http.get("/api/user/quota", void 0, opts);
  }
  /** Get user preferences. */
  async preferences(opts) {
    return this.http.get("/api/user/preferences", void 0, opts);
  }
  /** Update user preferences. */
  async updatePreferences(data, opts) {
    return this.http.post("/api/user/preferences", data, opts);
  }
};
var Organization = class {
  constructor(http) {
    this.http = http;
  }
  /** List organization members. */
  async members(opts) {
    return this.http.get("/api/org/users", void 0, opts);
  }
  /** Invite a user to the organization. */
  async invite(data, opts) {
    return this.http.post("/api/org/users/invite", data, opts);
  }
  /** List pending invitations. */
  async invitations(opts) {
    return this.http.get("/api/org/invitations", void 0, opts);
  }
};
var Health = class {
  constructor(http) {
    this.http = http;
  }
  /** Basic health check. */
  async check(opts) {
    return this.http.get("/api/health", void 0, opts);
  }
  /** Detailed health check. */
  async detailed(opts) {
    return this.http.get("/api/health/detailed", void 0, opts);
  }
  /** Get API manifest (version, endpoints). */
  async manifest(opts) {
    return this.http.get("/api/manifest", void 0, opts);
  }
};

// src/iato.ts
var IATO = class {
  constructor(config) {
    const http = new HttpClient(config);
    this.workspaces = new Workspaces(http);
    this.crawls = new Crawls(http);
    this.sitemaps = new Sitemaps(http);
    this.inventory = new Inventory(http);
    this.navigation = new Navigation(http);
    this.taxonomy = new Taxonomy(http);
    this.schedules = new Schedules(http);
    this.reports = new Reports(http);
    this.webhooks = new Webhooks(http);
    this.credentials = new Credentials(http);
    this.extractionRules = new ExtractionRules(http);
    this.formAuth = new FormAuths(http);
    this.auth = new Auth(http);
    this.users = new Users(http);
    this.org = new Organization(http);
    this.health = new Health(http);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Auth,
  AuthenticationError,
  Crawls,
  Credentials,
  ExtractionRules,
  FormAuths,
  Health,
  HttpClient,
  IATO,
  IATOError,
  Inventory,
  Navigation,
  NotFoundError,
  Organization,
  RateLimitError,
  Reports,
  Schedules,
  Sitemaps,
  Taxonomy,
  Users,
  ValidationError,
  Webhooks,
  Workspaces
});
