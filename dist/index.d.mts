interface IATOConfig {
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
interface RequestOptions {
    /** Override timeout for this request. */
    timeout?: number;
    /** AbortSignal to cancel the request. */
    signal?: AbortSignal;
    /** Additional headers. */
    headers?: Record<string, string>;
}
interface PaginationParams {
    page?: number;
    limit?: number;
}
interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    pages: number;
}
declare class IATOError extends Error {
    readonly status: number;
    readonly code: string;
    readonly details?: unknown | undefined;
    constructor(message: string, status: number, code: string, details?: unknown | undefined);
}
declare class AuthenticationError extends IATOError {
    constructor(message?: string);
}
declare class NotFoundError extends IATOError {
    constructor(resource: string);
}
declare class RateLimitError extends IATOError {
    readonly retryAfter: number;
    constructor(retryAfter?: number);
}
declare class ValidationError extends IATOError {
    constructor(message: string, details?: unknown);
}
interface Workspace {
    id: string;
    name: string;
    description?: string;
    created_at: string;
    updated_at: string;
    owner_id: string;
    tier: string;
    storage_used_bytes?: number;
}
interface CrawlJob {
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
interface CrawlSettings {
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
interface CrawlStartParams {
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
interface Page {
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
interface CrawlStats {
    total_pages: number;
    pages_by_status: Record<string, number>;
    avg_response_time_ms: number;
    total_links: number;
    broken_links: number;
    redirects: number;
}
interface BrokenLink {
    source_url: string;
    target_url: string;
    status_code: number;
    anchor_text?: string;
}
interface Redirect {
    from_url: string;
    to_url: string;
    status_code: number;
    chain_length: number;
}
interface RedirectMapEntry {
    source_url: string;
    destination_url: string;
    status_code: number;
    redirect_type: 'crawl_detected' | 'user_decision' | 'url_changed' | 'node_redirect';
    chain_length: number;
    notes: string;
}
interface RedirectMapSummary {
    total: number;
    crawl_detected: number;
    user_decision: number;
    url_changed: number;
    node_redirect: number;
}
interface Duplicate {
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
interface DuplicatesResponse {
    duplicate_pairs: Duplicate[];
    summary: {
        exact: number;
        near: number;
        partial: number;
        total: number;
    };
}
interface SeoIssue {
    url: string;
    type: string;
    severity: 'critical' | 'warning' | 'info';
    message: string;
    details?: unknown;
}
interface PerformanceData {
    url: string;
    response_time_ms: number;
    size_bytes: number;
    ttfb_ms?: number;
}
interface Sitemap {
    id: string;
    name: string;
    job_id: string;
    workspace_id: string;
    node_count: number;
    created_at: string;
    updated_at: string;
}
interface SitemapNode {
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
interface AIPlan {
    id: string;
    sitemap_id: string;
    status: 'pending' | 'executed' | 'rejected' | 'undone';
    description: string;
    operations: unknown[];
    created_at: string;
}
interface Conversation {
    id: string;
    sitemap_id: string;
    messages: Array<{
        role: string;
        content: string;
    }>;
    created_at: string;
}
interface InventoryItem {
    url: string;
    title?: string;
    content_type?: string;
    word_count?: number;
    status_code: number;
    depth: number;
    last_modified?: string;
}
interface InventoryStats {
    total_pages: number;
    by_content_type: Record<string, number>;
    by_status: Record<string, number>;
    avg_word_count: number;
}
interface NavigationMenu {
    id: string;
    name: string;
    type: string;
    items: NavigationItem[];
}
interface NavigationItem {
    url: string;
    label: string;
    children?: NavigationItem[];
}
interface NavigationStats {
    total_menus: number;
    total_items: number;
    max_depth: number;
    orphan_pages: number;
}
interface TaxonomyTerm {
    id: string;
    name: string;
    parent_id?: string;
    page_count: number;
    children?: TaxonomyTerm[];
}
interface Classification {
    page_url: string;
    term_id: string;
    confidence: number;
    status: 'pending' | 'approved' | 'rejected';
}
interface Schedule {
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
interface Report {
    id: string;
    job_id: string;
    type: string;
    status: string;
    created_at: string;
    download_url?: string;
}
interface Webhook {
    id: string;
    url: string;
    events: string[];
    is_active: boolean;
    secret?: string;
    created_at: string;
}
interface CompareResult {
    added: string[];
    removed: string[];
    changed: Array<{
        url: string;
        changes: unknown;
    }>;
    summary: {
        added: number;
        removed: number;
        changed: number;
    };
}
interface Credential {
    id: string;
    name: string;
    type: string;
    username?: string;
    created_at: string;
}
interface ExtractionRule {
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
interface ExtractedDataItem {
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
interface ExtractedDataResponse {
    data: ExtractedDataItem[];
    count: number;
    by_field: Record<string, {
        count: number;
        success: number;
    }>;
}
interface FormAuth {
    id: string;
    name: string;
    login_url: string;
    username: string;
    created_at: string;
}
interface ApiKey {
    id: string;
    name: string;
    key_prefix: string;
    created_at: string;
    last_used_at?: string;
}
interface UserProfile {
    id: string;
    email: string;
    name: string;
    role: string;
    org_id?: string;
}
interface Quota {
    tier: string;
    max_workspaces: number;
    max_projects: number;
    max_pages: number;
    max_storage_mb: number;
    used_workspaces: number;
    used_projects: number;
}
interface HealthStatus {
    status: string;
    version?: string;
    uptime?: number;
}
interface OrgMember {
    id: string;
    email: string;
    name: string;
    role: string;
    joined_at: string;
}
interface Invitation {
    id: string;
    email: string;
    role: string;
    status: string;
    created_at: string;
}

declare class HttpClient {
    private readonly baseUrl;
    private readonly apiKey;
    private readonly timeout;
    private readonly maxRetries;
    private readonly retryDelay;
    constructor(config: IATOConfig);
    get<T>(path: string, params?: Record<string, unknown>, opts?: RequestOptions): Promise<T>;
    post<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T>;
    put<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T>;
    patch<T>(path: string, body?: unknown, opts?: RequestOptions): Promise<T>;
    delete<T>(path: string, opts?: RequestOptions): Promise<T>;
    getBlob(path: string, params?: Record<string, unknown>, opts?: RequestOptions): Promise<ArrayBuffer>;
    private buildUrl;
    private request;
    private rawRequest;
    private parseError;
    private sleep;
}

declare class Workspaces {
    private readonly http;
    constructor(http: HttpClient);
    /** List all workspaces. */
    list(params?: PaginationParams, opts?: RequestOptions): Promise<{
        workspaces: Workspace[];
    }>;
    /** Create a new workspace. */
    create(data: {
        name: string;
        description?: string;
    }, opts?: RequestOptions): Promise<Workspace>;
    /** Get a workspace by ID. */
    get(workspaceId: string, opts?: RequestOptions): Promise<Workspace>;
    /** Update a workspace. */
    update(workspaceId: string, data: Partial<Pick<Workspace, 'name' | 'description'>>, opts?: RequestOptions): Promise<Workspace>;
    /** Delete a workspace. */
    delete(workspaceId: string, opts?: RequestOptions): Promise<void>;
    /** List workspace members. */
    members(workspaceId: string, opts?: RequestOptions): Promise<{
        members: OrgMember[];
    }>;
    /** Invite a user to a workspace. */
    invite(workspaceId: string, data: {
        email: string;
        role?: string;
    }, opts?: RequestOptions): Promise<{
        invitation: unknown;
    }>;
}

declare class Crawls {
    private readonly http;
    constructor(http: HttpClient);
    /** Start a new crawl. */
    start(params: CrawlStartParams, opts?: RequestOptions): Promise<CrawlJob>;
    /** List crawl jobs. */
    list(params?: PaginationParams & {
        workspace_id?: string;
        status?: string;
    }, opts?: RequestOptions): Promise<{
        jobs: CrawlJob[];
    }>;
    /** Get a crawl job by ID. */
    get(jobId: string, opts?: RequestOptions): Promise<CrawlJob>;
    /** Delete a crawl job. */
    delete(jobId: string, opts?: RequestOptions): Promise<void>;
    /** Batch delete crawl jobs. */
    batchDelete(jobIds: string[], opts?: RequestOptions): Promise<{
        deleted: number;
    }>;
    /** Batch export crawl jobs. */
    batchExport(jobIds: string[], format?: string, opts?: RequestOptions): Promise<unknown>;
    /** List pages for a crawl. */
    pages(jobId: string, params?: PaginationParams & {
        status_code?: number;
        content_type?: string;
    }, opts?: RequestOptions): Promise<{
        pages: Page[];
        total: number;
    }>;
    /** Get a single page by ID. */
    page(jobId: string, pageId: string, opts?: RequestOptions): Promise<Page>;
    /** Get crawl statistics. */
    stats(jobId: string, opts?: RequestOptions): Promise<CrawlStats>;
    /** Get broken links. */
    brokenLinks(jobId: string, opts?: RequestOptions): Promise<{
        broken_links: BrokenLink[];
    }>;
    /** Get redirects. */
    redirects(jobId: string, opts?: RequestOptions): Promise<{
        redirects: Redirect[];
    }>;
    /** Get duplicate pages. */
    duplicates(jobId: string, opts?: RequestOptions): Promise<DuplicatesResponse>;
    /** Get SEO issues. */
    seoIssues(jobId: string, opts?: RequestOptions): Promise<{
        issues: SeoIssue[];
    }>;
    /** Get performance data. */
    performance(jobId: string, opts?: RequestOptions): Promise<{
        pages: PerformanceData[];
    }>;
    /** Get resources (JS, CSS, images). */
    resources(jobId: string, opts?: RequestOptions): Promise<{
        resources: unknown[];
    }>;
    /** Get structured data (JSON-LD, microdata). */
    structuredData(jobId: string, opts?: RequestOptions): Promise<{
        structured_data: unknown[];
    }>;
    /** Get extracted data from custom extraction rules. */
    extractedData(jobId: string, params?: {
        field_name?: string;
        limit?: number;
        offset?: number;
    }, opts?: RequestOptions): Promise<ExtractedDataResponse>;
    /** Export crawl as CSV. */
    exportCsv(jobId: string, opts?: RequestOptions): Promise<ArrayBuffer>;
    /** Export crawl as JSON. */
    exportJson(jobId: string, opts?: RequestOptions): Promise<unknown>;
    /** Export crawl as XML sitemap. */
    exportSitemap(jobId: string, opts?: RequestOptions): Promise<ArrayBuffer>;
    /** Compare two crawl jobs. */
    compare(jobIdOld: string, jobIdNew: string, opts?: RequestOptions): Promise<CompareResult>;
    /**
     * Wait for a crawl to complete by polling.
     * @param jobId - Crawl job ID
     * @param intervalMs - Polling interval (default 5000ms)
     * @param timeoutMs - Maximum wait time (default 600000ms / 10 min)
     */
    waitForCompletion(jobId: string, intervalMs?: number, timeoutMs?: number): Promise<CrawlJob>;
}

declare class Sitemaps {
    private readonly http;
    constructor(http: HttpClient);
    /** List sitemaps. */
    list(params?: {
        workspace_id?: string;
        job_id?: string;
    }, opts?: RequestOptions): Promise<{
        sitemaps: Sitemap[];
    }>;
    /** Create a sitemap from a crawl job. */
    create(data: {
        job_id: string;
        name?: string;
    }, opts?: RequestOptions): Promise<Sitemap>;
    /** Get a sitemap by ID. */
    get(sitemapId: string, opts?: RequestOptions): Promise<Sitemap>;
    /** Update a sitemap. */
    update(sitemapId: string, data: Partial<Pick<Sitemap, 'name'>>, opts?: RequestOptions): Promise<Sitemap>;
    /** List nodes in a sitemap. */
    nodes(sitemapId: string, opts?: RequestOptions): Promise<{
        nodes: SitemapNode[];
    }>;
    /** Create a node. */
    createNode(sitemapId: string, data: Partial<SitemapNode>, opts?: RequestOptions): Promise<SitemapNode>;
    /** Update a node. */
    updateNode(sitemapId: string, nodeId: string, data: Partial<SitemapNode>, opts?: RequestOptions): Promise<SitemapNode>;
    /** Delete a node. */
    deleteNode(sitemapId: string, nodeId: string, opts?: RequestOptions): Promise<void>;
    /** Bulk update node positions. */
    bulkPosition(sitemapId: string, positions: Array<{
        id: string;
        x: number;
        y: number;
    }>, opts?: RequestOptions): Promise<void>;
    /** Send a message to the AI assistant. */
    chat(sitemapId: string, data: {
        message: string;
        conversation_id?: string;
    }, opts?: RequestOptions): Promise<{
        response: string;
        plan?: AIPlan;
        conversation_id: string;
    }>;
    /** Get AI assistant context for a sitemap. */
    aiContext(sitemapId: string, opts?: RequestOptions): Promise<unknown>;
    /** List conversations. */
    conversations(sitemapId: string, opts?: RequestOptions): Promise<{
        conversations: Conversation[];
    }>;
    /** Get a conversation. */
    conversation(sitemapId: string, conversationId: string, opts?: RequestOptions): Promise<Conversation>;
    /** Delete a conversation. */
    deleteConversation(sitemapId: string, conversationId: string, opts?: RequestOptions): Promise<void>;
    /** List plans. */
    plans(sitemapId: string, opts?: RequestOptions): Promise<{
        plans: AIPlan[];
    }>;
    /** Get a plan. */
    plan(sitemapId: string, planId: string, opts?: RequestOptions): Promise<AIPlan>;
    /** Execute a plan. */
    executePlan(sitemapId: string, planId: string, opts?: RequestOptions): Promise<{
        result: unknown;
    }>;
    /** Reject a plan. */
    rejectPlan(sitemapId: string, planId: string, opts?: RequestOptions): Promise<void>;
    /** Undo an executed plan. */
    undoPlan(sitemapId: string, planId: string, opts?: RequestOptions): Promise<void>;
    /** Update plan metadata. */
    updatePlan(sitemapId: string, planId: string, data: Partial<AIPlan>, opts?: RequestOptions): Promise<AIPlan>;
    /** AI analysis of sitemap structure. */
    analyze(sitemapId: string, opts?: RequestOptions): Promise<{
        analysis: unknown;
    }>;
    /** AI structure suggestions. */
    suggestStructure(sitemapId: string, opts?: RequestOptions): Promise<{
        suggestions: unknown;
    }>;
    /** Export sitemap as JSON. */
    exportJson(sitemapId: string, opts?: RequestOptions): Promise<unknown>;
    /** Export sitemap as CSV. */
    exportCsv(sitemapId: string, opts?: RequestOptions): Promise<ArrayBuffer>;
    /** Export sitemap as HTML. */
    exportHtml(sitemapId: string, params?: {
        theme?: string;
        color?: string;
    }, opts?: RequestOptions): Promise<ArrayBuffer>;
    /** Export redirect map as CSV. */
    exportRedirects(sitemapId: string, params?: {
        redirect_code?: number;
    }, opts?: RequestOptions): Promise<ArrayBuffer>;
    /** Export redirect map as JSON. */
    exportRedirectsJson(sitemapId: string, params?: {
        redirect_code?: number;
    }, opts?: RequestOptions): Promise<{
        redirects: RedirectMapEntry[];
        summary: RedirectMapSummary;
    }>;
}

declare class Inventory {
    private readonly http;
    constructor(http: HttpClient);
    /** Get content inventory for a crawl. */
    list(jobId: string, params?: PaginationParams & {
        content_type?: string;
    }, opts?: RequestOptions): Promise<{
        items: InventoryItem[];
        total: number;
    }>;
    /** Get inventory statistics. */
    stats(jobId: string, opts?: RequestOptions): Promise<InventoryStats>;
    /** Sync inventory data. */
    sync(jobId: string, opts?: RequestOptions): Promise<{
        synced: number;
    }>;
}
declare class Navigation {
    private readonly http;
    constructor(http: HttpClient);
    /** Get navigation statistics. */
    stats(jobId: string, opts?: RequestOptions): Promise<NavigationStats>;
    /** Detect navigation menus. */
    detect(jobId: string, opts?: RequestOptions): Promise<{
        menus: NavigationMenu[];
    }>;
    /** Get detected menus. */
    menus(jobId: string, opts?: RequestOptions): Promise<{
        menus: NavigationMenu[];
    }>;
    /** Validate navigation. */
    validate(jobId: string, opts?: RequestOptions): Promise<{
        validation: unknown;
    }>;
}
declare class Taxonomy {
    private readonly http;
    constructor(http: HttpClient);
    /** List taxonomy terms. */
    terms(jobId: string, opts?: RequestOptions): Promise<{
        terms: TaxonomyTerm[];
    }>;
    /** Create taxonomy terms. */
    createTerms(jobId: string, data: {
        terms: Array<{
            name: string;
            parent_id?: string;
        }>;
    }, opts?: RequestOptions): Promise<{
        terms: TaxonomyTerm[];
    }>;
    /** Validate taxonomy. */
    validate(jobId: string, opts?: RequestOptions): Promise<{
        valid: boolean;
        errors: unknown[];
    }>;
    /** Phase 1: Extract terms from crawl content. */
    extractTerms(jobId: string, opts?: RequestOptions): Promise<{
        terms: string[];
        count: number;
    }>;
    /** Phase 1b: Import extracted terms. */
    importExtracted(jobId: string, data: {
        terms: string[];
    }, opts?: RequestOptions): Promise<{
        imported: number;
    }>;
    /** Phase 2: Get AI-suggested hierarchy. */
    suggestHierarchy(jobId: string, opts?: RequestOptions): Promise<{
        hierarchy: TaxonomyTerm[];
    }>;
    /** Phase 2b: Set parent for a term. */
    setParent(jobId: string, data: {
        term_id: string;
        parent_id: string | null;
    }, opts?: RequestOptions): Promise<TaxonomyTerm>;
    /** Get hierarchy tree. */
    hierarchyTree(jobId: string, opts?: RequestOptions): Promise<{
        tree: TaxonomyTerm[];
    }>;
    /** Phase 3: Auto-classify pages. */
    autoClassify(jobId: string, opts?: RequestOptions): Promise<{
        classifications: Classification[];
    }>;
    /** Phase 4: Get pending classifications for review. */
    pendingClassifications(jobId: string, opts?: RequestOptions): Promise<{
        classifications: Classification[];
    }>;
    /** Review a single classification. */
    reviewClassification(jobId: string, data: {
        page_url: string;
        term_id: string;
        action: 'approve' | 'reject';
    }, opts?: RequestOptions): Promise<Classification>;
    /** Bulk review classifications. */
    bulkReview(jobId: string, data: {
        reviews: Array<{
            page_url: string;
            term_id: string;
            action: 'approve' | 'reject';
        }>;
    }, opts?: RequestOptions): Promise<{
        reviewed: number;
    }>;
    /** Export taxonomy as JSON. */
    exportJson(jobId: string, opts?: RequestOptions): Promise<unknown>;
    /** Export taxonomy as CSV. */
    exportCsv(jobId: string, opts?: RequestOptions): Promise<ArrayBuffer>;
    /** Export taxonomy as SKOS. */
    exportSkos(jobId: string, opts?: RequestOptions): Promise<ArrayBuffer>;
}

declare class Schedules {
    private readonly http;
    constructor(http: HttpClient);
    list(opts?: RequestOptions): Promise<{
        schedules: Schedule[];
    }>;
    create(data: {
        name: string;
        url: string;
        frequency: string;
        workspace_id: string;
        schedule_time?: string;
        settings?: CrawlSettings;
    }, opts?: RequestOptions): Promise<Schedule>;
    update(scheduleId: string, data: Partial<Schedule>, opts?: RequestOptions): Promise<Schedule>;
    delete(scheduleId: string, opts?: RequestOptions): Promise<void>;
    /** Trigger an immediate run. */
    run(scheduleId: string, opts?: RequestOptions): Promise<{
        job_id: string;
    }>;
}
declare class Reports {
    private readonly http;
    constructor(http: HttpClient);
    list(opts?: RequestOptions): Promise<{
        reports: Report[];
    }>;
    generate(data: {
        job_id: string;
        type?: string;
    }, opts?: RequestOptions): Promise<Report>;
    download(reportId: string, opts?: RequestOptions): Promise<ArrayBuffer>;
}
declare class Webhooks {
    private readonly http;
    constructor(http: HttpClient);
    list(opts?: RequestOptions): Promise<{
        webhooks: Webhook[];
    }>;
    create(data: {
        url: string;
        events: string[];
        secret?: string;
    }, opts?: RequestOptions): Promise<Webhook>;
    delete(webhookId: string, opts?: RequestOptions): Promise<void>;
    test(webhookId: string, opts?: RequestOptions): Promise<{
        success: boolean;
        status_code: number;
    }>;
    /**
     * Verify a webhook signature.
     * @param payload - Raw request body string
     * @param signature - Value of the X-IATO-Signature header
     * @param secret - Webhook secret
     */
    verifySignature(payload: string, signature: string, secret: string): Promise<boolean>;
}
declare class Credentials {
    private readonly http;
    constructor(http: HttpClient);
    list(opts?: RequestOptions): Promise<{
        credentials: Credential[];
    }>;
    create(data: {
        name: string;
        type: string;
        username: string;
        password: string;
    }, opts?: RequestOptions): Promise<Credential>;
}
declare class ExtractionRules {
    private readonly http;
    constructor(http: HttpClient);
    list(opts?: RequestOptions): Promise<{
        rules: ExtractionRule[];
    }>;
    get(ruleId: number, opts?: RequestOptions): Promise<ExtractionRule>;
    create(data: {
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
    }, opts?: RequestOptions): Promise<ExtractionRule>;
    update(ruleId: number, data: Partial<Omit<ExtractionRule, 'id' | 'created_at' | 'updated_at'>>, opts?: RequestOptions): Promise<ExtractionRule>;
    delete(ruleId: number, opts?: RequestOptions): Promise<void>;
    test(data: {
        url: string;
        rule: {
            rule_type: 'xpath' | 'css' | 'regex';
            selector: string;
            target?: 'text' | 'html' | 'attribute' | 'count';
            target_attribute?: string;
            regex_group?: number;
        };
    }, opts?: RequestOptions): Promise<{
        status: string;
        url: string;
        results: unknown[];
        count: number;
    }>;
}
declare class FormAuths {
    private readonly http;
    constructor(http: HttpClient);
    list(opts?: RequestOptions): Promise<{
        form_auths: FormAuth[];
    }>;
    create(data: {
        name: string;
        login_url: string;
        username: string;
        password: string;
        username_field?: string;
        password_field?: string;
        submit_selector?: string;
    }, opts?: RequestOptions): Promise<FormAuth>;
}
declare class Auth {
    private readonly http;
    constructor(http: HttpClient);
    /** Get current user profile. */
    me(opts?: RequestOptions): Promise<{
        user: UserProfile;
    }>;
    /** List API keys. */
    apiKeys(opts?: RequestOptions): Promise<{
        api_keys: ApiKey[];
    }>;
    /** Create an API key. */
    createApiKey(data: {
        name: string;
    }, opts?: RequestOptions): Promise<ApiKey & {
        key: string;
    }>;
    /** Delete an API key. */
    deleteApiKey(keyId: string, opts?: RequestOptions): Promise<void>;
}
declare class Users {
    private readonly http;
    constructor(http: HttpClient);
    /** Get user quota. */
    quota(opts?: RequestOptions): Promise<Quota>;
    /** Get user preferences. */
    preferences(opts?: RequestOptions): Promise<Record<string, unknown>>;
    /** Update user preferences. */
    updatePreferences(data: Record<string, unknown>, opts?: RequestOptions): Promise<Record<string, unknown>>;
}
declare class Organization {
    private readonly http;
    constructor(http: HttpClient);
    /** List organization members. */
    members(opts?: RequestOptions): Promise<{
        users: OrgMember[];
    }>;
    /** Invite a user to the organization. */
    invite(data: {
        email: string;
        role?: string;
    }, opts?: RequestOptions): Promise<{
        invitation: Invitation;
    }>;
    /** List pending invitations. */
    invitations(opts?: RequestOptions): Promise<{
        invitations: Invitation[];
    }>;
}
declare class Health {
    private readonly http;
    constructor(http: HttpClient);
    /** Basic health check. */
    check(opts?: RequestOptions): Promise<HealthStatus>;
    /** Detailed health check. */
    detailed(opts?: RequestOptions): Promise<HealthStatus & {
        database: string;
        redis: string;
    }>;
    /** Get API manifest (version, endpoints). */
    manifest(opts?: RequestOptions): Promise<unknown>;
}

/**
 * IATO SDK client.
 *
 * @example
 * ```typescript
 * import { IATO } from '@iato/sdk';
 *
 * const iato = new IATO({ apiKey: 'your-api-key' });
 *
 * const job = await iato.crawls.start({
 *   url: 'https://example.com',
 *   workspace_id: 'ws_abc123',
 * });
 *
 * const completed = await iato.crawls.waitForCompletion(job.id);
 * const issues = await iato.crawls.seoIssues(completed.id);
 * ```
 */
declare class IATO {
    /** Workspace management. */
    readonly workspaces: Workspaces;
    /** Crawl jobs — start, monitor, analyze, export. */
    readonly crawls: Crawls;
    /** Visual sitemaps — nodes, AI assistant, plans. */
    readonly sitemaps: Sitemaps;
    /** Content inventory for a crawl. */
    readonly inventory: Inventory;
    /** Navigation detection and validation. */
    readonly navigation: Navigation;
    /** AI-powered taxonomy builder. */
    readonly taxonomy: Taxonomy;
    /** Scheduled recurring crawls. */
    readonly schedules: Schedules;
    /** Report generation and download. */
    readonly reports: Reports;
    /** Webhook management and verification. */
    readonly webhooks: Webhooks;
    /** Stored credentials for authenticated crawling. */
    readonly credentials: Credentials;
    /** Custom data extraction rules. */
    readonly extractionRules: ExtractionRules;
    /** Form-based authentication configs. */
    readonly formAuth: FormAuths;
    /** Authentication and API key management. */
    readonly auth: Auth;
    /** User quota and preferences. */
    readonly users: Users;
    /** Organization member and invitation management. */
    readonly org: Organization;
    /** Health checks and API manifest. */
    readonly health: Health;
    constructor(config: IATOConfig);
}

export { type AIPlan, type ApiKey, Auth, AuthenticationError, type BrokenLink, type Classification, type CompareResult, type Conversation, type CrawlJob, type CrawlSettings, type CrawlStartParams, type CrawlStats, Crawls, type Credential, Credentials, type Duplicate, type ExtractionRule, ExtractionRules, type FormAuth, FormAuths, Health, type HealthStatus, HttpClient, IATO, type IATOConfig, IATOError, Inventory, type InventoryItem, type InventoryStats, type Invitation, Navigation, type NavigationItem, type NavigationMenu, type NavigationStats, NotFoundError, type OrgMember, Organization, type Page, type PaginatedResponse, type PaginationParams, type PerformanceData, type Quota, RateLimitError, type Redirect, type RedirectMapEntry, type RedirectMapSummary, type Report, Reports, type RequestOptions, type Schedule, Schedules, type SeoIssue, type Sitemap, type SitemapNode, Sitemaps, Taxonomy, type TaxonomyTerm, type UserProfile, Users, ValidationError, type Webhook, Webhooks, type Workspace, Workspaces };
