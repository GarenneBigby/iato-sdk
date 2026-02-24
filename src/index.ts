export { IATO } from './iato';
export { HttpClient } from './client';

// Types
export type {
  IATOConfig,
  RequestOptions,
  PaginationParams,
  PaginatedResponse,
  Workspace,
  CrawlJob,
  CrawlSettings,
  CrawlStartParams,
  Page,
  CrawlStats,
  BrokenLink,
  Redirect,
  Duplicate,
  SeoIssue,
  PerformanceData,
  Sitemap,
  SitemapNode,
  AIPlan,
  Conversation,
  InventoryItem,
  InventoryStats,
  NavigationMenu,
  NavigationItem,
  NavigationStats,
  TaxonomyTerm,
  Classification,
  Schedule,
  Report,
  Webhook,
  CompareResult,
  Credential,
  ExtractionRule,
  FormAuth,
  ApiKey,
  UserProfile,
  Quota,
  HealthStatus,
  OrgMember,
  Invitation,
} from './types';

// Errors
export {
  IATOError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
} from './types';

// Resource classes (for advanced composition)
export {
  Workspaces,
  Crawls,
  Sitemaps,
  Inventory,
  Navigation,
  Taxonomy,
  Schedules,
  Reports,
  Webhooks,
  Credentials,
  ExtractionRules,
  FormAuths,
  Auth,
  Users,
  Organization,
  Health,
} from './resources';
