import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { promptsApi, type PromptTemplate, type UpdatePromptRequest } from '../api/prompts';

export default function EditPrompt() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<PromptTemplate | null>(null);
  const [formData, setFormData] = useState<UpdatePromptRequest>({
    name: '',
    description: '',
    category: '',
    is_active: true,
    template_content: '',
    version_number: '',
  });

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

      const activeVersion = data.versions.find((v) => v.is_active_version);

      setFormData({
        name: data.name,
        description: data.description || '',
        category: data.category || '',
        is_active: data.is_active,
        template_content: activeVersion?.template_content || '',
        version_number: activeVersion?.version_number || '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load prompt template');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setSaving(true);
    setError(null);

    try {
      await promptsApi.update(parseInt(id, 10), formData);
      navigate('/prompts');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update prompt template');
    } finally {
      setSaving(false);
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
        <h1 className="text-2xl font-bold text-surface-900">Edit Prompt Template</h1>
        <p className="text-sm text-surface-500 mt-1">{prompt.name}</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white rounded-lg border border-surface-200 p-6 space-y-4">
            <h2 className="text-lg font-semibold text-surface-900">Basic Information</h2>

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
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-surface-700 mb-2">
                Category
              </label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-surface-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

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

            <div className="flex items-center gap-4 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/prompts')}
                className="px-6 py-2 border border-surface-300 text-surface-700 rounded-lg hover:bg-surface-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>

        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-surface-200 p-6">
            <h2 className="text-lg font-semibold text-surface-900 mb-4">Active Version</h2>
            {activeVersion ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-2">
                    Version Number
                  </label>
                  <input
                    type="text"
                    value={formData.version_number}
                    onChange={(e) => setFormData({ ...formData, version_number: e.target.value })}
                    className="w-full px-4 py-2 border border-surface-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono"
                    placeholder="e.g. 1.0.0"
                  />
                  <p className="text-xs text-surface-500 mt-1">If left empty, a new version will be automatically generated.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 mb-2">
                    Template Content
                  </label>
                  <textarea
                    value={formData.template_content}
                    onChange={(e) => setFormData({ ...formData, template_content: e.target.value })}
                    className="w-full px-4 py-2 border border-surface-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
                    rows={12}
                    placeholder="Enter your prompt template here..."
                  />
                </div>
              </div>
            ) : (
              <p className="text-surface-500">No active version</p>
            )}
          </div>

          <div className="bg-white rounded-lg border border-surface-200 p-6">
            <h2 className="text-lg font-semibold text-surface-900 mb-4">Variables</h2>
            {prompt.variables.length > 0 ? (
              <div className="space-y-2">
                {prompt.variables.map((variable) => (
                  <div
                    key={variable.id}
                    className="px-4 py-2 bg-surface-50 border border-surface-200 rounded-lg"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-medium">
                        {variable.variable_name}
                      </span>
                      {variable.is_required && (
                        <span className="text-xs px-2 py-1 bg-red-100 text-red-800 rounded">
                          Required
                        </span>
                      )}
                    </div>
                    {variable.description && (
                      <p className="text-sm text-surface-500 mt-1">{variable.description}</p>
                    )}
                    {variable.sample_value && (
                      <p className="text-xs text-surface-400 mt-1">
                        Sample: {variable.sample_value}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-surface-500">No variables defined</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
