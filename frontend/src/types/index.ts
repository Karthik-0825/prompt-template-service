export interface Agent {
  id: number;
  name: string;
  description: string | null;
  workflow_type: string;
  active_version_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface AgentVersion {
  id: number;
  agent_id: number;
  version_number: number;
  notes: string | null;
  created_at: string;
}

export interface PromptConfig {
  system_prompt: string;
  user_template_prompt: string;
  instructions?: string | null;
  constraints?: string | null;
  expected_behavior?: string | null;
  data_mapping_definition?: Record<string, unknown> | null;
}

export interface LLMConfig {
  model_name: string;
  temperature: number;
  max_input_tokens: number;
  max_output_tokens: number;
  top_p?: number | null;
  frequency_penalty?: number | null;
  presence_penalty?: number | null;
}

export interface InputSchemaConfig {
  input_schema: Record<string, unknown>;
  required_fields?: string[] | null;
  validation_rules?: Record<string, unknown> | null;
}

export interface OutputSchemaConfig {
  output_schema: Record<string, unknown>;
  scoring_fields?: string[] | null;
  classification_categories?: string[] | null;
  validation_rules?: Record<string, unknown> | null;
  deterministic_mode: boolean;
}

export interface ExampleConfig {
  example_input: Record<string, unknown>;
  example_output: Record<string, unknown>;
  sort_order: number;
}

export interface CostEstimate {
  estimated_input_tokens?: number | null;
  estimated_output_tokens?: number | null;
  estimated_cost_per_call?: number | null;
}

export interface FullVersion {
  id: number;
  agent_id: number;
  version_number: number;
  notes?: string | null;
  created_at: string;
  prompt?: PromptConfig | null;
  llm_config?: LLMConfig | null;
  input_schema?: InputSchemaConfig | null;
  output_schema?: OutputSchemaConfig | null;
  examples: ExampleConfig[];
  cost_estimate?: CostEstimate | null;
}

export interface VersionSnapshot {
  prompt?: PromptConfig | null;
  llm_config?: LLMConfig | null;
  input_schema?: InputSchemaConfig | null;
  output_schema?: OutputSchemaConfig | null;
  examples?: ExampleConfig[];
  cost_estimate?: CostEstimate | null;
}

export interface CreateVersionRequest {
  notes?: string | null;
  snapshot?: VersionSnapshot | null;
}

export interface ExecutionLog {
  id: number;
  version_id: number;
  input_data: Record<string, unknown>;
  output_data?: Record<string, unknown> | null;
  success: boolean;
  error_message?: string | null;
  executed_at: string;
  duration_ms?: number | null;
}

export interface ExecuteResponse {
  success: boolean;
  output_data?: Record<string, unknown> | null;
  error_message?: string | null;
  execution_log_id?: number | null;
  duration_ms?: number | null;
  input_tokens?: number | null;
  output_tokens?: number | null;
  estimated_cost?: number | null;
}
