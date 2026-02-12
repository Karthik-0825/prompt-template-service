import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { agentsApi } from '../api/agents'
import type { VersionSnapshot } from '../types'
import JsonEditor from '../components/JsonEditor'

export default function OutputSchemaEditor() {
  const { agentId, versionId } = useParams()
  const aid = parseInt(agentId!, 10)
  const vid = parseInt(versionId!, 10)
  const queryClient = useQueryClient()
  const { data: full } = useQuery({
    queryKey: ['version', aid, vid],
    queryFn: () => agentsApi.getVersion(aid, vid),
    enabled: !!agentId && !!versionId,
  })
  const schema = full?.output_schema
  const [schemaJson, setSchemaJson] = useState('{}')
  const [scoringFieldsJson, setScoringFieldsJson] = useState('[]')
  const [classificationJson, setClassificationJson] = useState('[]')
  const [deterministicMode, setDeterministicMode] = useState(false)

  useEffect(() => {
    if (schema) {
      setSchemaJson(
        schema.output_schema && typeof schema.output_schema === 'object'
          ? JSON.stringify(schema.output_schema, null, 2)
          : '{}'
      )
      setScoringFieldsJson(
        schema.scoring_fields && Array.isArray(schema.scoring_fields)
          ? JSON.stringify(schema.scoring_fields, null, 2)
          : '[]'
      )
      setClassificationJson(
        schema.classification_categories && Array.isArray(schema.classification_categories)
          ? JSON.stringify(schema.classification_categories, null, 2)
          : '[]'
      )
      setDeterministicMode(schema.deterministic_mode ?? false)
    }
  }, [schema])

  const save = useMutation({
    mutationFn: (snapshot: VersionSnapshot) =>
      agentsApi.createVersion(aid, { notes: `Update output schema (from v${full?.version_number})`, snapshot }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', aid] })
      queryClient.invalidateQueries({ queryKey: ['agent-versions', aid] })
    },
  })

  const handleSave = () => {
    let outputSchema: Record<string, unknown> = {}
    let scoringFields: string[] = []
    let classificationCategories: string[] = []
    try {
      outputSchema = JSON.parse(schemaJson)
      scoringFields = JSON.parse(scoringFieldsJson)
      classificationCategories = JSON.parse(classificationJson)
    } catch {
      alert('Invalid JSON in schema or categories')
      return
    }
    const snapshot: VersionSnapshot = {
      prompt: full?.prompt ?? undefined,
      llm_config: full?.llm_config ?? undefined,
      input_schema: full?.input_schema ?? undefined,
      output_schema: {
        output_schema: outputSchema,
        scoring_fields: scoringFields,
        classification_categories: classificationCategories,
        validation_rules: full?.output_schema?.validation_rules ?? undefined,
        deterministic_mode: deterministicMode,
      },
      examples: full?.examples ?? [],
    }
    save.mutate(snapshot)
  }

  if (!full) return <div className="text-surface-500">Loading...</div>

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/agents/${aid}/versions`} className="text-primary-600 hover:underline">← Versions</Link>
        <h1 className="text-2xl font-semibold text-surface-900">Output Schema (v{full.version_number})</h1>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Output schema (JSON Schema)</label>
          <JsonEditor
            value={schemaJson}
            onChange={setSchemaJson}
            rows={14}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Scoring fields (JSON array)</label>
          <JsonEditor
            value={scoringFieldsJson}
            onChange={setScoringFieldsJson}
            rows={3}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Classification categories (JSON array)</label>
          <JsonEditor
            value={classificationJson}
            onChange={setClassificationJson}
            rows={3}
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="det"
            checked={deterministicMode}
            onChange={(e) => setDeterministicMode(e.target.checked)}
          />
          <label htmlFor="det" className="text-sm font-medium text-surface-700">Deterministic mode</label>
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
