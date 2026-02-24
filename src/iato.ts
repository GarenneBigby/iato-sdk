import { HttpClient } from './client';
import type { IATOConfig } from './types';
import {
  Workspaces, Crawls, Sitemaps,
  Inventory, Navigation, Taxonomy,
  Schedules, Reports, Webhooks, Credentials,
  ExtractionRules, FormAuths, Auth, Users,
  Organization, Health,
} from './resources';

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
export class IATO {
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

  constructor(config: IATOConfig) {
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
}
