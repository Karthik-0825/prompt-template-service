import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { agentsApi } from '../api/agents'
import type { LLMConfig as LLMConfigType, VersionSnapshot } from '../types'

export default function LLMConfig() {
  const { agentId, versionId } = useParams()
  const aid = parseInt(agentId!, 10)
  const vid = parseInt(versionId!, 10)
  const queryClient = useQueryClient()
  const { data: full } = useQuery({
    queryKey: ['version', aid, vid],
    queryFn: () => agentsApi.getVersion(aid, vid),
    enabled: !!agentId && !!versionId,
  })
  const cfg = full?.llm_config
  const [modelName, setModelName] = useState('')
  const [temperature, setTemperature] = useState(0.7)
  const [maxInputTokens, setMaxInputTokens] = useState(4096)
  const [maxOutputTokens, setMaxOutputTokens] = useState(1024)
  const [topP, setTopP] = useState(1)
  const [frequencyPenalty, setFrequencyPenalty] = useState(0)
  const [presencePenalty, setPresencePenalty] = useState(0)

  useEffect(() => {
    if (cfg) {
      setModelName(cfg.model_name ?? 'gpt-4')
      setTemperature(cfg.temperature ?? 0.7)
      setMaxInputTokens(cfg.max_input_tokens ?? 4096)
      setMaxOutputTokens(cfg.max_output_tokens ?? 1024)
      setTopP(cfg.top_p ?? 1)
      setFrequencyPenalty(cfg.frequency_penalty ?? 0)
      setPresencePenalty(cfg.presence_penalty ?? 0)
    }
  }, [cfg])

  const save = useMutation({
    mutationFn: (snapshot: VersionSnapshot) =>
      agentsApi.createVersion(aid, { notes: `Update LLM config (from v${full?.version_number})`, snapshot }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', aid] })
      queryClient.invalidateQueries({ queryKey: ['agent-versions', aid] })
    },
  })

  const handleSave = () => {
    const snapshot: VersionSnapshot = {
      prompt: full?.prompt ?? undefined,
      llm_config: {
        model_name: modelName,
        temperature: temperature,
        max_input_tokens: maxInputTokens,
        max_output_tokens: maxOutputTokens,
        top_p: topP,
        frequency_penalty: frequencyPenalty,
        presence_penalty: presencePenalty,
      },
      input_schema: full?.input_schema ?? undefined,
      output_schema: full?.output_schema ?? undefined,
      examples: full?.examples ?? [],
    }
    save.mutate(snapshot)
  }

  if (!full) return <div className="text-surface-500">Loading...</div>

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/agents/${aid}/versions`} className="text-primary-600 hover:underline">← Versions</Link>
        <h1 className="text-2xl font-semibold text-surface-900">LLM Config (v{full.version_number})</h1>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Model name</label>
          <input
            type="text"
            value={modelName}
            onChange={(e) => setModelName(e.target.value)}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Temperature</label>
          <input
            type="number"
            step={0.1}
            min={0}
            max={2}
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Max input tokens</label>
          <input
            type="number"
            min={1}
            value={maxInputTokens}
            onChange={(e) => setMaxInputTokens(parseInt(e.target.value, 10))}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Max output tokens</label>
          <input
            type="number"
            min={1}
            value={maxOutputTokens}
            onChange={(e) => setMaxOutputTokens(parseInt(e.target.value, 10))}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Top P</label>
          <input
            type="number"
            step={0.1}
            min={0}
            max={1}
            value={topP}
            onChange={(e) => setTopP(parseFloat(e.target.value))}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Frequency penalty</label>
          <input
            type="number"
            step={0.1}
            value={frequencyPenalty}
            onChange={(e) => setFrequencyPenalty(parseFloat(e.target.value))}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Presence penalty</label>
          <input
            type="number"
            step={0.1}
            value={presencePenalty}
            onChange={(e) => setPresencePenalty(parseFloat(e.target.value))}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg"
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
      </div>
    </div>
  )
}
