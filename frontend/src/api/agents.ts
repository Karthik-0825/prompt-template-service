import { api } from './client';
import type {
  Agent,
  AgentVersion,
  FullVersion,
  CreateVersionRequest,
  ExecutionLog,
  ExecuteResponse,
} from '../types';

export interface AgentListResult {
  agents: Agent[];
  total: number;
}

export interface VersionListResult {
  versions: AgentVersion[];
  total: number;
}

export interface LogListResult {
  logs: ExecutionLog[];
  total: number;
}

export const agentsApi = {
  list: (params?: { skip?: number; limit?: number }) =>
    api.get<AgentListResult>(
      `/agents?skip=${params?.skip ?? 0}&limit=${params?.limit ?? 100}`
    ),
  get: (id: number) => api.get<Agent>(`/agents/${id}`),
  create: (body: { name: string; description?: string; workflow_type: string }) =>
    api.post<Agent>('/agents', body),
  update: (id: number, body: Partial<{ name: string; description: string; workflow_type: string; active_version_id: number }>) =>
    api.put<Agent>(`/agents/${id}`, body),
  versions: (agentId: number) =>
    api.get<VersionListResult>(`/agents/${agentId}/versions`),
  getVersion: (agentId: number, versionId: number) =>
    api.get<FullVersion>(`/agents/${agentId}/versions/${versionId}`),
  createVersion: (agentId: number, body: CreateVersionRequest) =>
    api.post<AgentVersion>(`/agents/${agentId}/versions`, body),
  execute: (agentId: number, body: { input_data: Record<string, unknown>; use_examples?: boolean }) =>
    api.post<ExecuteResponse>(`/agents/${agentId}/execute`, body),
  logs: (agentId: number, params?: { skip?: number; limit?: number }) =>
    api.get<LogListResult>(
      `/agents/${agentId}/logs?skip=${params?.skip ?? 0}&limit=${params?.limit ?? 50}`
    ),
};
