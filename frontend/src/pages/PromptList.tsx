import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { promptsApi, type PromptTemplateListItem } from '../api/prompts';

export default function PromptList() {
  const [prompts, setPrompts] = useState<PromptTemplateListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPrompts();
  }, []);

  const loadPrompts = async () => {
    try {
      setLoading(true);
      const data = await promptsApi.list();
      setPrompts(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load prompts');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this prompt template?')) {
      return;
    }

    try {
      await promptsApi.delete(id);
      await loadPrompts();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete prompt');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-surface-400">Loading prompts...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
        Error: {error}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Prompt Templates</h1>
          <p className="text-sm text-surface-500 mt-1">Manage your prompt templates</p>
        </div>
        <Link
          to="/prompts/new"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          + New Prompt Template
        </Link>
      </div>

      {prompts.length === 0 ? (
        <div className="bg-surface-50 border border-surface-200 rounded-lg p-12 text-center">
          <p className="text-surface-500 mb-4">No prompt templates found</p>
          <Link
            to="/prompts/new"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            Create your first prompt template
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-surface-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-50 border-b border-surface-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">
                  Version
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-surface-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-surface-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {prompts.map((prompt) => (
                <tr key={prompt.id} className="hover:bg-surface-50">
                  <td className="px-6 py-4">
                    <Link
                      to={`/prompts/${prompt.id}`}
                      className="font-medium text-surface-900 hover:text-primary-600"
                    >
                      {prompt.name}
                    </Link>
                    {prompt.description && (
                      <p className="text-sm text-surface-500 mt-1">{prompt.description}</p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-surface-600">
                    {prompt.category || '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-surface-600">
                    {prompt.active_version || '-'}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        prompt.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {prompt.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-surface-500">
                    {new Date(prompt.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/prompts/${prompt.id}/test`}
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        Test
                      </Link>
                      <Link
                        to={`/prompts/${prompt.id}`}
                        className="text-surface-600 hover:text-surface-700 text-sm font-medium"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(prompt.id)}
                        className="text-red-600 hover:text-red-700 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
