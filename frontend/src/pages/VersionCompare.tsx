import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { agentsApi } from '../api/agents'

export default function VersionCompare() {
  const { agentId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const id = parseInt(agentId!, 10)
  const v1 = searchParams.get('v1')
  const v2 = searchParams.get('v2')
  const vid1 = v1 ? parseInt(v1, 10) : null
  const vid2 = v2 ? parseInt(v2, 10) : null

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

  const { data: full1 } = useQuery({
    queryKey: ['version', id, vid1],
    queryFn: () => agentsApi.getVersion(id, vid1!),
    enabled: !!vid1 && !!agentId,
  })
  const { data: full2 } = useQuery({
    queryKey: ['version', id, vid2],
    queryFn: () => agentsApi.getVersion(id, vid2!),
    enabled: !!vid2 && !!agentId,
  })

  const setV1 = (val: string) => {
    const params = new URLSearchParams(searchParams)
    params.set('v1', val)
    setSearchParams(params)
  }
  const setV2 = (val: string) => {
    const params = new URLSearchParams(searchParams)
    params.set('v2', val)
    setSearchParams(params)
  }

  if (!agent) return <div className="text-surface-500">Loading...</div>

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to={`/agents/${id}/versions`} className="text-sm text-primary-600 hover:underline">← Back to Versions</Link>
          <h1 className="text-2xl font-bold text-surface-900 mt-1">Compare Versions</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Version 1 Slot */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-sm font-bold text-surface-400 uppercase tracking-wider">Baseline</label>
            <select
              value={vid1 || ''}
              onChange={(e) => setV1(e.target.value)}
              className="flex-1 bg-white border border-surface-200 rounded-lg px-3 py-1.5 text-sm"
            >
              <option value="">Select version...</option>
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  v{v.version_number} - {v.notes || 'No notes'}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-surface-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-surface-50 border-b border-surface-200 px-4 py-2 flex items-center justify-between">
              <span className="text-xs font-bold text-surface-400">CONFIGURATION</span>
              {full1 && <span className="text-[10px] bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded font-bold uppercase">v{full1.version_number}</span>}
            </div>
            {full1 ? (
              <pre className="text-[11px] font-mono p-4 overflow-auto max-h-[70vh] leading-relaxed">
                {JSON.stringify({
                  prompt: full1.prompt,
                  llm_config: full1.llm_config,
                  input_schema: full1.input_schema?.input_schema,
                  output_schema: full1.output_schema?.output_schema,
                }, null, 2)}
              </pre>
            ) : (
              <div className="p-20 text-center text-surface-300 italic text-sm">Select a baseline version</div>
            )}
          </div>
        </div>

        {/* Version 2 Slot */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-sm font-bold text-surface-400 uppercase tracking-wider">Comparison</label>
            <select
              value={vid2 || ''}
              onChange={(e) => setV2(e.target.value)}
              className="flex-1 bg-white border border-surface-200 rounded-lg px-3 py-1.5 text-sm"
            >
              <option value="">Select version...</option>
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  v{v.version_number} - {v.notes || 'No notes'}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-surface-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-surface-50 border-b border-surface-200 px-4 py-2 flex items-center justify-between">
              <span className="text-xs font-bold text-surface-400">CONFIGURATION</span>
              {full2 && <span className="text-[10px] bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded font-bold uppercase">v{full2.version_number}</span>}
            </div>
            {full2 ? (
              <pre className="text-[11px] font-mono p-4 overflow-auto max-h-[70vh] leading-relaxed">
                {JSON.stringify({
                  prompt: full2.prompt,
                  llm_config: full2.llm_config,
                  input_schema: full2.input_schema?.input_schema,
                  output_schema: full2.output_schema?.output_schema,
                }, null, 2)}
              </pre>
            ) : (
              <div className="p-20 text-center text-surface-300 italic text-sm">Select a comparison version</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
