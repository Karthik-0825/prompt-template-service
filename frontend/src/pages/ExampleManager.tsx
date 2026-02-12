import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { agentsApi } from '../api/agents'
import type { ExampleConfig, VersionSnapshot } from '../types'

export default function ExampleManager() {
  const { agentId, versionId } = useParams()
  const aid = parseInt(agentId!, 10)
  const vid = parseInt(versionId!, 10)
  const queryClient = useQueryClient()
  const { data: full } = useQuery({
    queryKey: ['version', aid, vid],
    queryFn: () => agentsApi.getVersion(aid, vid),
    enabled: !!agentId && !!versionId,
  })
  const examples = full?.examples ?? []
  const [examplesJson, setExamplesJson] = useState('[]')

  useEffect(() => {
    setExamplesJson(JSON.stringify(examples, null, 2))
  }, [examples])

  const save = useMutation({
    mutationFn: (snapshot: VersionSnapshot) =>
      agentsApi.createVersion(aid, { notes: `Update examples (from v${full?.version_number})`, snapshot }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', aid] })
      queryClient.invalidateQueries({ queryKey: ['agent-versions', aid] })
      queryClient.invalidateQueries({ queryKey: ['version', aid, vid] })
    },
  })

  const handleSave = () => {
    let parsed: ExampleConfig[]
    try {
      parsed = JSON.parse(examplesJson)
      if (!Array.isArray(parsed)) throw new Error('Must be array')
      parsed = parsed.map((ex, i) => ({
        example_input: ex.example_input ?? {},
        example_output: ex.example_output ?? {},
        sort_order: ex.sort_order ?? i,
      }))
    } catch {
      return
    }
    const snapshot: VersionSnapshot = {
      prompt: full?.prompt ?? undefined,
      llm_config: full?.llm_config ?? undefined,
      input_schema: full?.input_schema ?? undefined,
      output_schema: full?.output_schema ?? undefined,
      examples: parsed,
    }
    save.mutate(snapshot)
  }

  if (!full) return <div className="text-surface-500">Loading...</div>

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/agents/${aid}/versions`} className="text-primary-600 hover:underline">← Versions</Link>
        <h1 className="text-2xl font-semibold text-surface-900">Few-shot Examples (v{full.version_number})</h1>
      </div>
      <div className="space-y-4">
        <p className="text-sm text-surface-600">
          JSON array of objects with <code className="bg-surface-100 px-1 rounded">example_input</code>,{' '}
          <code className="bg-surface-100 px-1 rounded">example_output</code>, and optional{' '}
          <code className="bg-surface-100 px-1 rounded">sort_order</code>.
        </p>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Examples (JSON)</label>
          <textarea
            value={examplesJson}
            onChange={(e) => setExamplesJson(e.target.value)}
            rows={16}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg font-mono text-sm"
          />
        </div>
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleSave}
            disabled={save.isPending}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {save.isPending ? 'Saving as new version...' : 'Save as new version'}
          </button>
          <Link to={`/agents/${aid}/versions`} className="px-4 py-2 border border-surface-200 rounded-lg hover:bg-surface-100">
            Cancel
          </Link>
        </div>
        {save.isError && <p className="text-red-600 text-sm">{String(save.error)}</p>}
      </div>
    </div>
  )
}
