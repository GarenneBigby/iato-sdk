import type { HttpClient } from '../client';
import type { Workspace, PaginationParams, RequestOptions, OrgMember } from '../types';

export class Workspaces {
  constructor(private readonly http: HttpClient) {}

  /** List all workspaces. */
  async list(params?: PaginationParams, opts?: RequestOptions): Promise<{ workspaces: Workspace[] }> {
    return this.http.get('/api/workspaces', params as Record<string, unknown>, opts);
  }

  /** Create a new workspace. */
  async create(data: { name: string; description?: string }, opts?: RequestOptions): Promise<Workspace> {
    return this.http.post('/api/workspaces', data, opts);
  }

  /** Get a workspace by ID. */
  async get(workspaceId: string, opts?: RequestOptions): Promise<Workspace> {
    return this.http.get(`/api/workspaces/${workspaceId}`, undefined, opts);
  }

  /** Update a workspace. */
  async update(workspaceId: string, data: Partial<Pick<Workspace, 'name' | 'description'>>, opts?: RequestOptions): Promise<Workspace> {
    return this.http.put(`/api/workspaces/${workspaceId}`, data, opts);
  }

  /** Delete a workspace. */
  async delete(workspaceId: string, opts?: RequestOptions): Promise<void> {
    await this.http.delete(`/api/workspaces/${workspaceId}`, opts);
  }

  /** List workspace members. */
  async members(workspaceId: string, opts?: RequestOptions): Promise<{ members: OrgMember[] }> {
    return this.http.get(`/api/workspaces/${workspaceId}/members`, undefined, opts);
  }

  /** Invite a user to a workspace. */
  async invite(workspaceId: string, data: { email: string; role?: string }, opts?: RequestOptions): Promise<{ invitation: unknown }> {
    return this.http.post(`/api/workspaces/${workspaceId}/invite`, data, opts);
  }
}
