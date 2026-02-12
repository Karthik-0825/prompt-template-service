import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { promptsApi, type PromptTemplate, type RenderPromptRequest } from '../api/prompts';

export default function TestPrompt() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<PromptTemplate | null>(null);
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [renderedPrompt, setRenderedPrompt] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadPrompt(parseInt(id, 10));
    }
  }, [id]);

  const loadPrompt = async (promptId: number) => {
    try {
      setLoading(true);
      const data = await promptsApi.get(promptId);
      setPrompt(data);
      
      // Initialize variables with sample values
      const initialVars: Record<string, string> = {};
      data.variables.forEach((variable) => {
        initialVars[variable.variable_name] = variable.sample_value || '';
      });
      setVariables(initialVars);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load prompt template');
    } finally {
      setLoading(false);
    }
  };

  const handleRender = async () => {
    if (!id || !prompt) return;

    setRendering(true);
    setError(null);
    setRenderedPrompt(null);

    try {
      const request: RenderPromptRequest = {
        template_id: parseInt(id, 10),
        variables,
      };
      const result = await promptsApi.render(parseInt(id, 10), request);
      setRenderedPrompt(result.rendered_prompt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to render prompt');
    } finally {
      setRendering(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-surface-400">Loading prompt template...</div>
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        Prompt template not found
      </div>
    );
  }

  const activeVersion = prompt.versions.find((v) => v.is_active_version);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-surface-900">Test Prompt Template</h1>
        <p className="text-sm text-surface-500 mt-1">{prompt.name}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-surface-200 p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-surface-900 mb-4">Template Variables</h2>
            {prompt.variables.length > 0 ? (
              <div className="space-y-4">
                {prompt.variables.map((variable) => (
                  <div key={variable.id}>
                    <label className="block text-sm font-medium text-surface-700 mb-2">
                      {variable.variable_name}
                      {variable.is_required && (
                        <span className="text-red-500 ml-1">*</span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={variables[variable.variable_name] || ''}
                      onChange={(e) =>
                        setVariables({ ...variables, [variable.variable_name]: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-surface-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder={variable.sample_value || 'Enter value'}
                    />
                    {variable.description && (
                      <p className="text-xs text-surface-500 mt-1">{variable.description}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-surface-500">No variables defined for this template</p>
            )}
          </div>

          <button
            onClick={handleRender}
            disabled={rendering}
            className="w-full px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors font-medium"
          >
            {rendering ? 'Rendering...' : 'Render Prompt'}
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-surface-200 p-6">
            <h2 className="text-lg font-semibold text-surface-900 mb-4">Template Preview</h2>
            {activeVersion ? (
              <pre className="px-4 py-3 bg-surface-50 border border-surface-200 rounded-lg text-sm whitespace-pre-wrap font-mono">
                {activeVersion.template_content}
              </pre>
            ) : (
              <p className="text-surface-500">No active version</p>
            )}
          </div>

          {renderedPrompt && (
            <div className="bg-white rounded-lg border border-surface-200 p-6">
              <h2 className="text-lg font-semibold text-surface-900 mb-4">Rendered Prompt</h2>
              <pre className="px-4 py-3 bg-green-50 border border-green-200 rounded-lg text-sm whitespace-pre-wrap font-mono">
                {renderedPrompt}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
