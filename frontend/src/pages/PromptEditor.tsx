import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { agentsApi } from '../api/agents'
import PromptWithHighlights from '../components/PromptWithHighlights'
import type { VersionSnapshot } from '../types'
import JsonEditor from '../components/JsonEditor'

export default function PromptEditor() {
  const { agentId, versionId } = useParams()
  const aid = parseInt(agentId!, 10)
  const vid = parseInt(versionId!, 10)
  const queryClient = useQueryClient()
  const { data: full } = useQuery({
    queryKey: ['version', aid, vid],
    queryFn: () => agentsApi.getVersion(aid, vid),
    enabled: !!agentId && !!versionId,
  })
  const prompt = full?.prompt ?? null
  const [systemPrompt, setSystemPrompt] = useState('')
  const [userTemplate, setUserTemplate] = useState('')
  const [instructions, setInstructions] = useState('')
  const [constraints, setConstraints] = useState('')
  const [expectedBehavior, setExpectedBehavior] = useState('')
  const [dataMappingJson, setDataMappingJson] = useState('{}')

  useEffect(() => {
    if (prompt) {
      setSystemPrompt(prompt.system_prompt ?? '')
      setUserTemplate(prompt.user_template_prompt ?? '')
      setInstructions(prompt.instructions ?? '')
      setConstraints(prompt.constraints ?? '')
      setExpectedBehavior(prompt.expected_behavior ?? '')
      setDataMappingJson(
        typeof prompt.data_mapping_definition === 'object' && prompt.data_mapping_definition
          ? JSON.stringify(prompt.data_mapping_definition, null, 2)
          : '{}'
      )
    }
  }, [prompt])

  const save = useMutation({
    mutationFn: (snapshot: VersionSnapshot) =>
      agentsApi.createVersion(aid, { notes: `Update prompt (from v${full?.version_number})`, snapshot }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', aid] })
      queryClient.invalidateQueries({ queryKey: ['agent-versions', aid] })
    },
  })

  const handleSave = () => {
    let mapping: Record<string, unknown> = {}
    try {
      mapping = JSON.parse(dataMappingJson)
    } catch {
      alert('Invalid JSON in data mapping')
      return
    }
    const snapshot: VersionSnapshot = {
      prompt: {
        system_prompt: systemPrompt,
        user_template_prompt: userTemplate,
        instructions: instructions || undefined,
        constraints: constraints || undefined,
        expected_behavior: expectedBehavior || undefined,
        data_mapping_definition: mapping,
      },
      llm_config: full?.llm_config ?? undefined,
      input_schema: full?.input_schema ?? undefined,
      output_schema: full?.output_schema ?? undefined,
      examples: full?.examples ?? [],
    }
    save.mutate(snapshot)
  }

  if (!full) return <div className="text-surface-500">Loading...</div>

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/agents/${aid}/versions`} className="text-primary-600 hover:underline">← Versions</Link>
        <h1 className="text-2xl font-semibold text-surface-900">Prompt Editor (v{full.version_number})</h1>
      </div>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">System prompt</label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg font-mono text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">User template (use {'{{variable}}'} for placeholders)</label>
          <textarea
            value={userTemplate}
            onChange={(e) => setUserTemplate(e.target.value)}
            rows={6}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg font-mono text-sm"
          />
          <div className="mt-2 p-2 bg-surface-100 rounded text-sm">
            <span className="text-surface-600">Preview: </span>
            <PromptWithHighlights text={userTemplate} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Instructions</label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-surface-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1">Constraints</label>
            <textarea
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-surface-200 rounded-lg"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Expected behavior</label>
          <textarea
            value={expectedBehavior}
            onChange={(e) => setExpectedBehavior(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Data mapping (JSON)</label>
          <JsonEditor
            value={dataMappingJson}
            onChange={setDataMappingJson}
            rows={6}
          />
        </div>
        <div className="flex gap-2">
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
