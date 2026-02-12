import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { agentsApi } from '../api/agents'
import type { VersionSnapshot } from '../types'

export default function VersionHistory() {
  const { agentId } = useParams()
  const id = parseInt(agentId!, 10)
  const queryClient = useQueryClient()
  const { data: agent } = useQuery({
    queryKey: ['agent', id],
    queryFn: () => agentsApi.get(id),
    enabled: !!agentId,
  })
  const { data: versionsData } = useQuery({
    queryKey: ['agent-versions', id],
    queryFn: () => agentsApi.versions(id),
    enabled: !!agentId,
  })
  const versions = versionsData?.versions ?? []
  const activeVersionId = agent?.active_version_id

  const createVersion = useMutation({
    mutationFn: (body: { notes?: string; snapshot?: VersionSnapshot }) =>
      agentsApi.createVersion(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent-versions', id] })
      queryClient.invalidateQueries({ queryKey: ['agent', id] })
    },
  })

  const setActive = useMutation({
    mutationFn: (versionId: number) =>
      agentsApi.update(id, { active_version_id: versionId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', id] })
    },
  })

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Version History</h1>
          <p className="text-sm text-surface-500 mt-1">Track and manage configuration snapshots for {agent?.name}.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => createVersion.mutate({ notes: 'New snapshot' })}
            disabled={createVersion.isPending}
            className="btn-primary"
          >
            {createVersion.isPending ? 'Stamping...' : 'New Snapshot'}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {versions.map((v) => (
          <div
            key={v.id}
            className={`group flex items-center justify-between p-5 bg-white rounded-2xl border transition-all ${activeVersionId === v.id ? 'border-primary-200 shadow-sm ring-1 ring-primary-100' : 'border-surface-200 hover:border-surface-300'
              }`}
          >
            <div className="flex items-center gap-6">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-sm ${activeVersionId === v.id ? 'bg-primary-600 text-white' : 'bg-surface-50 text-surface-400'
                }`}>
                v{v.version_number}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-surface-900">{v.notes || 'No description provided'}</span>
                  {activeVersionId === v.id && (
                    <span className="text-[10px] px-2 py-0.5 bg-primary-100 text-primary-700 rounded font-bold uppercase tracking-wider">Active</span>
                  )}
                </div>
                <div className="text-[10px] text-surface-400 mt-1 font-medium">STAMPED ON {new Date(v.created_at).toLocaleString()}</div>
              </div>
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              {activeVersionId !== v.id && (
                <button
                  onClick={() => setActive.mutate(v.id)}
                  className="px-3 py-1.5 text-xs font-bold text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                >
                  SET ACTIVE
                </button>
              )}
              <div className="w-px h-4 bg-surface-200 mx-2"></div>
              <div className="flex gap-1 text-[11px] font-bold text-surface-500 uppercase tracking-tight">
                <Link to={`/agents/${id}/versions/${v.id}/prompt`} className="px-2 py-1.5 hover:text-primary-600 hover:bg-surface-50 rounded-md">Prompt</Link>
                <Link to={`/agents/${id}/versions/${v.id}/llm`} className="px-2 py-1.5 hover:text-primary-600 hover:bg-surface-50 rounded-md">LLM</Link>
                <Link to={`/agents/${id}/versions/${v.id}/input-schema`} className="px-2 py-1.5 hover:text-primary-600 hover:bg-surface-50 rounded-md">Input</Link>
                <Link to={`/agents/${id}/versions/${v.id}/output-schema`} className="px-2 py-1.5 hover:text-primary-600 hover:bg-surface-50 rounded-md">Output</Link>
              </div>
              <div className="w-px h-4 bg-surface-200 mx-2"></div>
              <Link
                to={`/agents/${id}/compare?v1=${v.id}&v2=${activeVersionId ?? versions[0]?.id ?? v.id}`}
                className="px-3 py-1.5 text-xs font-bold bg-surface-900 text-white rounded-lg hover:bg-black transition-colors"
              >
                COMPARE
              </Link>
            </div>
          </div>
        ))}
      </div>
      {versions.length === 0 && (
        <p className="text-surface-500">No versions yet. Create a new version from the current config.</p>
      )}
    </div>
  )
}
