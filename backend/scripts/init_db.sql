-- Prompt Template Platform - MySQL Schema
-- Run once: mysql -u root -p < backend/scripts/init_db.sql
-- Or with Docker: docker exec -i <mysql_container> mysql -uroot -p<password> < backend/scripts/init_db.sql

-- 1. Agents (without active_version_id first to avoid circular FK)
CREATE TABLE IF NOT EXISTS agents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    workflow_type VARCHAR(100) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Agent versions (full snapshot per version)
CREATE TABLE IF NOT EXISTS agent_versions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    agent_id INT NOT NULL,
    version_number INT NOT NULL,
    notes VARCHAR(500),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_version_agent FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE,
    UNIQUE KEY uq_agent_version (agent_id, version_number)
);

-- 3. Add active_version_id to agents
ALTER TABLE agents ADD COLUMN active_version_id INT NULL;
ALTER TABLE agents ADD CONSTRAINT fk_agent_active_version FOREIGN KEY (active_version_id) REFERENCES agent_versions(id) ON DELETE SET NULL;

-- 4. Agent prompts
CREATE TABLE IF NOT EXISTS agent_prompts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    system_prompt TEXT NOT NULL,
    user_template_prompt TEXT NOT NULL,
    instructions TEXT,
    constraints TEXT,
    expected_behavior TEXT,
    data_mapping_definition JSON,
    CONSTRAINT fk_prompt_version FOREIGN KEY (version_id) REFERENCES agent_versions(id) ON DELETE CASCADE
);

-- 5. Agent LLM configs
CREATE TABLE IF NOT EXISTS agent_llm_configs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    model_name VARCHAR(100) NOT NULL DEFAULT 'gpt-4',
    temperature FLOAT NOT NULL DEFAULT 0.7,
    max_input_tokens INT NOT NULL DEFAULT 4096,
    max_output_tokens INT NOT NULL DEFAULT 1024,
    top_p FLOAT DEFAULT 1.0,
    frequency_penalty FLOAT DEFAULT 0.0,
    presence_penalty FLOAT DEFAULT 0.0,
    CONSTRAINT fk_llm_version FOREIGN KEY (version_id) REFERENCES agent_versions(id) ON DELETE CASCADE
);

-- 6. Agent input schemas
CREATE TABLE IF NOT EXISTS agent_input_schemas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    input_schema JSON NOT NULL,
    required_fields JSON,
    validation_rules JSON,
    CONSTRAINT fk_input_version FOREIGN KEY (version_id) REFERENCES agent_versions(id) ON DELETE CASCADE
);

-- 7. Agent output schemas
CREATE TABLE IF NOT EXISTS agent_output_schemas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    output_schema JSON NOT NULL,
    scoring_fields JSON,
    classification_categories JSON,
    validation_rules JSON,
    deterministic_mode TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_output_version FOREIGN KEY (version_id) REFERENCES agent_versions(id) ON DELETE CASCADE
);

-- 8. Agent examples (few-shot)
CREATE TABLE IF NOT EXISTS agent_examples (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    example_input JSON NOT NULL,
    example_output JSON NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_example_version FOREIGN KEY (version_id) REFERENCES agent_versions(id) ON DELETE CASCADE
);

-- 9. Agent execution logs
CREATE TABLE IF NOT EXISTS agent_execution_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    input_data JSON NOT NULL,
    output_data JSON,
    success TINYINT(1) NOT NULL DEFAULT 1,
    error_message TEXT,
    executed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    duration_ms INT,
    CONSTRAINT fk_log_version FOREIGN KEY (version_id) REFERENCES agent_versions(id) ON DELETE CASCADE
);

-- 10. Agent token usage
CREATE TABLE IF NOT EXISTS agent_token_usage (
    id INT AUTO_INCREMENT PRIMARY KEY,
    version_id INT NOT NULL,
    execution_log_id INT NULL,
    input_tokens INT NOT NULL DEFAULT 0,
    output_tokens INT NOT NULL DEFAULT 0,
    estimated_cost FLOAT,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usage_version FOREIGN KEY (version_id) REFERENCES agent_versions(id) ON DELETE CASCADE,
    CONSTRAINT fk_usage_log FOREIGN KEY (execution_log_id) REFERENCES agent_execution_logs(id) ON DELETE SET NULL
);

CREATE INDEX idx_agents_workflow ON agents(workflow_type);
CREATE INDEX idx_agent_versions_agent ON agent_versions(agent_id);
CREATE INDEX idx_execution_logs_version ON agent_execution_logs(version_id);
CREATE INDEX idx_execution_logs_executed ON agent_execution_logs(executed_at);
