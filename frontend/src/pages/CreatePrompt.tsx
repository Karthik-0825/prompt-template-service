import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { promptsApi, type CreatePromptRequest, type PromptVariable } from '../api/prompts';

export default function CreatePrompt() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreatePromptRequest>({
    name: '',
    description: '',
    category: '',
    is_active: true,
    template_content: '',
    version_number: '1.0.0',
    variables: [],
  });

  const extractVariables = (content: string): string[] => {
    const regex = /\{\{(\w+)\}\}/g;
    const matches = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
      matches.push(match[1]);
    }
    return Array.from(new Set(matches));
  };

  const handleContentChange = (content: string) => {
    setFormData((prev) => {
      const newContent = { ...prev, template_content: content };
      const variables = extractVariables(content);
      const existingVarNames = new Set(prev.variables?.map((v) => v.variable_name) || []);
      
      // Add new variables
      const newVariables: PromptVariable[] = [
        ...(prev.variables || []),
        ...variables
          .filter((v) => !existingVarNames.has(v))
          .map((v) => ({
            variable_name: v,
            is_required: true,
            sample_value: '',
            description: '',
          })),
      ];

      // Remove variables that are no longer in content
      const updatedVariables = newVariables.filter((v) =>
        variables.includes(v.variable_name)
      );

      return { ...newContent, variables: updatedVariables };
    });
  };

  const updateVariable = (index: number, field: keyof PromptVariable, value: string | boolean) => {
    setFormData((prev) => {
      const variables = [...(prev.variables || [])];
      variables[index] = { ...variables[index], [field]: value };
      return { ...prev, variables };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await promptsApi.create(formData);
      navigate('/prompts');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create prompt template');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">Create Prompt Template</h1>
        <p className="text-sm text-surface-500 mt-1">Create a new prompt template</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-lg border border-surface-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-2">
              Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-surface-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Customer Support Prompt"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-surface-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={3}
              placeholder="Describe the purpose of this prompt template"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-2">
              Category
            </label>
            <input
              type="text"
              value={formData.category || ''}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 border border-surface-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Customer Support, Sales, etc."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-2">
              Template Content *
            </label>
            <textarea
              required
              value={formData.template_content}
              onChange={(e) => handleContentChange(e.target.value)}
              className="w-full px-4 py-2 border border-surface-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
              rows={10}
              placeholder="Enter your prompt template. Use {{variable_name}} for variables."
            />
            <p className="text-xs text-surface-500 mt-1">
              Use {'{{variable_name}}'} syntax for variables
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-2">
              Version Number
            </label>
            <input
              type="text"
              value={formData.version_number}
              onChange={(e) => setFormData({ ...formData, version_number: e.target.value })}
              className="w-full px-4 py-2 border border-surface-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="1.0.0"
            />
          </div>

          {formData.variables && formData.variables.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-2">
                Variables
              </label>
              <div className="space-y-3">
                {formData.variables.map((variable, index) => (
                  <div
                    key={index}
                    className="border border-surface-200 rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={variable.variable_name}
                          readOnly
                          className="w-full px-3 py-2 bg-surface-50 border border-surface-300 rounded-lg font-mono text-sm"
                        />
                      </div>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={variable.is_required}
                          onChange={(e) =>
                            updateVariable(index, 'is_required', e.target.checked)
                          }
                          className="rounded"
                        />
                        <span className="text-sm text-surface-700">Required</span>
                      </label>
                    </div>
                    <div>
                      <input
                        type="text"
                        value={variable.sample_value || ''}
                        onChange={(e) =>
                          updateVariable(index, 'sample_value', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-surface-300 rounded-lg text-sm"
                        placeholder="Sample value"
                      />
                    </div>
                    <div>
                      <textarea
                        value={variable.description || ''}
                        onChange={(e) =>
                          updateVariable(index, 'description', e.target.value)
                        }
                        className="w-full px-3 py-2 border border-surface-300 rounded-lg text-sm"
                        rows={2}
                        placeholder="Variable description"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded"
            />
            <label htmlFor="is_active" className="text-sm text-surface-700">
              Active
            </label>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Creating...' : 'Create Prompt Template'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/prompts')}
            className="px-6 py-2 border border-surface-300 text-surface-700 rounded-lg hover:bg-surface-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
