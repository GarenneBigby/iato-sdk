// ─── Configuration ───

export interface IATOConfig {
  /** API key for authentication. */
  apiKey: string;
  /** Base URL of the IATO API. Defaults to `https://iato.ai`. */
  baseUrl?: string;
  /** Request timeout in milliseconds. Defaults to `30000`. */
  timeout?: number;
  /** Max retries on transient failures. Defaults to `2`. */
  maxRetries?: number;
  /** Delay between retries in ms. Defaults to `1000`. */
  retryDelay?: number;
}

export interface RequestOptions {
  /** Override timeout for this request. */
  timeout?: number;
  /** AbortSignal to cancel the request. */
  signal?: AbortSignal;
  /** Additional headers. */
  headers?: Record<string, string>;
}

// ─── Pagination ───

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// ─── Errors ───

export class IATOError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'IATOError';
  }
}

export class AuthenticationError extends IATOError {
  constructor(message = 'Invalid or missing API key') {
    super(message, 401, 'authentication_error');
    this.name = 'AuthenticationError';
  }
}

export class NotFoundError extends IATOError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'not_found');
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends IATOError {
  public readonly retryAfter: number;
  constructor(retryAfter = 60) {
    super(`Rate limit exceeded. Retry after ${retryAfter}s`, 429, 'rate_limit');
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

export class ValidationError extends IATOError {
  constructor(message: string, details?: unknown) {
    super(message, 422, 'validation_error', details);
    this.name = 'ValidationError';
  }
}

// ─── Domain Types ───

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  owner_id: string;
  tier: string;
  storage_used_bytes?: number;
}

export interface CrawlJob {
  id: string;
  url: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  workspace_id: string;
  pages_crawled: number;
  pages_total: number;
  max_pages: number;
  max_depth: number;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  error?: string;
  settings?: CrawlSettings;
}

export interface CrawlSettings {
  max_pages?: number;
  max_depth?: number;
  respect_robots?: boolean;
  include_screenshots?: boolean;
  js_rendering?: boolean;
  js_wait_time?: number;
  custom_headers?: Record<string, string>;
  allowed_domains?: string[];
  excluded_paths?: string[];
  credential_id?: string;
  form_auth_id?: string;
  extraction_rule_ids?: string[];
}

export interface CrawlStartParams {
  url: string;
  workspace_id: string;
  max_pages?: number;
  max_depth?: number;
  respect_robots?: boolean;
  include_screenshots?: boolean;
  js_rendering?: boolean;
  js_wait_time?: number;
  custom_headers?: Record<string, string>;
  allowed_domains?: string[];
  excluded_paths?: string[];
  credential_id?: string;
  form_auth_id?: string;
  extraction_rule_ids?: string[];
  /** Enable duplicate page detection during crawl (default: true). */
  detect_duplicates?: boolean;
  idempotency_key?: string;
}

export interface Page {
  id: string;
  job_id: string;
  url: string;
  status_code: number;
  title?: string;
  description?: string;
  content_type?: string;
  word_count?: number;
  response_time_ms?: number;
  depth: number;
  links_in: number;
  links_out: number;
  h1?: string;
  canonical?: string;
  robots?: string;
  created_at: string;
}

export interface CrawlStats {
  total_pages: number;
  pages_by_status: Record<string, number>;
  avg_response_time_ms: number;
  total_links: number;
  broken_links: number;
  redirects: number;
}

export interface BrokenLink {
  source_url: string;
  target_url: string;
  status_code: number;
  anchor_text?: string;
}

export interface Redirect {
  from_url: string;
  to_url: string;
  status_code: number;
  chain_length: number;
}

export interface RedirectMapEntry {
  source_url: string;
  destination_url: string;
  status_code: number;
  redirect_type: 'crawl_detected' | 'user_decision' | 'url_changed' | 'node_redirect';
  chain_length: number;
  notes: string;
}

export interface RedirectMapSummary {
  total: number;
  crawl_detected: number;
  user_decision: number;
  url_changed: number;
  node_redirect: number;
}

export interface Duplicate {
  page_id_1: number;
  page_id_2: number;
  url_1: string;
  url_2: string;
  title_1?: string;
  title_2?: string;
  similarity_score: number;
  duplicate_type: 'exact' | 'near' | 'partial';
  title_match: boolean;
  content_hash_match: boolean;
}

export interface DuplicatesResponse {
  duplicate_pairs: Duplicate[];
  summary: { exact: number; near: number; partial: number; total: number };
}

export interface SeoIssue {
  url: string;
  type: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  details?: unknown;
}

export interface PerformanceData {
  url: string;
  response_time_ms: number;
  size_bytes: number;
  ttfb_ms?: number;
}

export interface Sitemap {
  id: string;
  name: string;
  job_id: string;
  workspace_id: string;
  node_count: number;
  created_at: string;
  updated_at: string;
}

export interface SitemapNode {
  id: string;
  sitemap_id: string;
  parent_id?: string;
  url?: string;
  title: string;
  type: string;
  position_x?: number;
  position_y?: number;
  status?: string;
  notes?: string;
}

export interface AIPlan {
  id: string;
  sitemap_id: string;
  status: 'pending' | 'executed' | 'rejected' | 'undone';
  description: string;
  operations: unknown[];
  created_at: string;
}

export interface Conversation {
  id: string;
  sitemap_id: string;
  messages: Array<{ role: string; content: string }>;
  created_at: string;
}

export interface InventoryItem {
  url: string;
  title?: string;
  content_type?: string;
  word_count?: number;
  status_code: number;
  depth: number;
  last_modified?: string;
}

export interface InventoryStats {
  total_pages: number;
  by_content_type: Record<string, number>;
  by_status: Record<string, number>;
  avg_word_count: number;
}

export interface NavigationMenu {
  id: string;
  name: string;
  type: string;
  items: NavigationItem[];
}

export interface NavigationItem {
  url: string;
  label: string;
  children?: NavigationItem[];
}

export interface NavigationStats {
  total_menus: number;
  total_items: number;
  max_depth: number;
  orphan_pages: number;
}

export interface TaxonomyTerm {
  id: string;
  name: string;
  parent_id?: string;
  page_count: number;
  children?: TaxonomyTerm[];
}

export interface Classification {
  page_url: string;
  term_id: string;
  confidence: number;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Schedule {
  id: string;
  name: string;
  url: string;
  frequency: string;
  schedule_time?: string;
  is_active: boolean;
  workspace_id: string;
  base_job_id?: string;
  next_run_at?: string;
  last_run_at?: string;
  settings?: CrawlSettings;
}

export interface Report {
  id: string;
  job_id: string;
  type: string;
  status: string;
  created_at: string;
  download_url?: string;
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
  is_active: boolean;
  secret?: string;
  created_at: string;
}

export interface CompareResult {
  added: string[];
  removed: string[];
  changed: Array<{ url: string; changes: unknown }>;
  summary: { added: number; removed: number; changed: number };
}

export interface Credential {
  id: string;
  name: string;
  type: string;
  username?: string;
  created_at: string;
}

export interface ExtractionRule {
  id: number;
  name: string;
  description?: string;
  rule_type: 'xpath' | 'css' | 'regex';
  selector: string;
  target: 'text' | 'html' | 'attribute' | 'count';
  target_attribute?: string;
  regex_group?: number;
  required: boolean;
  default_value?: string;
  match_all: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ExtractedDataItem {
  id: number;
  page_id: number;
  job_id: number;
  rule_id: number;
  field_name: string;
  extracted_value: string | null;
  extraction_success: boolean;
  error_message: string | null;
  created_at: string;
  page_url: string;
  rule_name: string;
}

export interface ExtractedDataResponse {
  data: ExtractedDataItem[];
  count: number;
  by_field: Record<string, { count: number; success: number }>;
}

export interface FormAuth {
  id: string;
  name: string;
  login_url: string;
  username: string;
  created_at: string;
}

export interface ApiKey {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: string;
  org_id?: string;
}

export interface Quota {
  tier: string;
  max_workspaces: number;
  max_projects: number;
  max_pages: number;
  max_storage_mb: number;
  used_workspaces: number;
  used_projects: number;
}

export interface HealthStatus {
  status: string;
  version?: string;
  uptime?: number;
}

export interface OrgMember {
  id: string;
  email: string;
  name: string;
  role: string;
  joined_at: string;
}

export interface Invitation {
  id: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
}
