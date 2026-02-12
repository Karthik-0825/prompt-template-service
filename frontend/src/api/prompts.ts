import { api } from './client';

export interface PromptVariable {
  id?: number;
  template_id?: number;
  variable_name: string;
  is_required: boolean;
  sample_value?: string;
  description?: string;
}

export interface PromptVersion {
  id: number;
  template_id: number;
  version_number: string;
  template_content: string;
  is_active_version: boolean;
  created_at: string;
}

export interface PromptTemplate {
  id: number;
  name: string;
  description?: string;
  category?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  versions: PromptVersion[];
  variables: PromptVariable[];
}

export interface PromptTemplateListItem {
  id: number;
  name: string;
  description?: string;
  category?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  active_version?: string;
}

export interface CreatePromptRequest {
  name: string;
  description?: string;
  category?: string;
  is_active?: boolean;
  template_content: string;
  version_number?: string;
  variables?: PromptVariable[];
}

export interface UpdatePromptRequest {
  name?: string;
  description?: string;
  category?: string;
  is_active?: boolean;
  template_content?: string;
  version_number?: string;
}

export interface RenderPromptRequest {
  template_id: number;
  variables: Record<string, string>;
  version_id?: number;
}

export interface RenderPromptResponse {
  rendered_prompt: string;
  template_id: number;
  version_number?: string;
  used_variables: Record<string, string>;
}

export const promptsApi = {
  list: (params?: { skip?: number; limit?: number }) =>
    api.get<PromptTemplateListItem[]>(
      `/prompts?skip=${params?.skip ?? 0}&limit=${params?.limit ?? 100}`
    ),
  get: (id: number) => api.get<PromptTemplate>(`/prompts/${id}`),
  create: (body: CreatePromptRequest) =>
    api.post<PromptTemplate>('/prompts', body),
  update: (id: number, body: UpdatePromptRequest) =>
    api.put<PromptTemplate>(`/prompts/${id}`, body),
  delete: (id: number) => api.delete<void>(`/prompts/${id}`),
  render: (templateId: number, body: RenderPromptRequest) =>
    api.post<RenderPromptResponse>(`/prompts/${templateId}/render`, body),
};
