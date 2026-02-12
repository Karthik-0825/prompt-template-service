import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { agentsApi } from '../api/agents'
import type { VersionSnapshot } from '../types'
import JsonEditor from '../components/JsonEditor'

export default function InputSchemaEditor() {
  const { agentId, versionId } = useParams()
  const aid = parseInt(agentId!, 10)
  const vid = parseInt(versionId!, 10)
  const queryClient = useQueryClient()
  const { data: full } = useQuery({
    queryKey: ['version', aid, vid],
    queryFn: () => agentsApi.getVersion(aid, vid),
    enabled: !!agentId && !!versionId,
  })
  const schema = full?.input_schema
  const [schemaJson, setSchemaJson] = useState('{}')
  const [requiredFieldsJson, setRequiredFieldsJson] = useState('[]')

  useEffect(() => {
    if (schema) {
      setSchemaJson(
        schema.input_schema && typeof schema.input_schema === 'object'
          ? JSON.stringify(schema.input_schema, null, 2)
          : '{}'
      )
      setRequiredFieldsJson(
        schema.required_fields && Array.isArray(schema.required_fields)
          ? JSON.stringify(schema.required_fields, null, 2)
          : '[]'
      )
    }
  }, [schema])

  const save = useMutation({
    mutationFn: (snapshot: VersionSnapshot) =>
      agentsApi.createVersion(aid, { notes: `Update input schema (from v${full?.version_number})`, snapshot }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', aid] })
      queryClient.invalidateQueries({ queryKey: ['agent-versions', aid] })
    },
  })

  const handleSave = () => {
    let inputSchema: Record<string, unknown> = {}
    let requiredFields: string[] = []
    try {
      inputSchema = JSON.parse(schemaJson)
      requiredFields = JSON.parse(requiredFieldsJson)
    } catch {
      alert('Invalid JSON in schema or required fields')
      return
    }
    const snapshot: VersionSnapshot = {
      prompt: full?.prompt ?? undefined,
      llm_config: full?.llm_config ?? undefined,
      input_schema: {
        input_schema: inputSchema,
        required_fields: requiredFields,
        validation_rules: full?.input_schema?.validation_rules ?? undefined,
      },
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
        <h1 className="text-2xl font-semibold text-surface-900">Input Schema (v{full.version_number})</h1>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Input schema (JSON Schema)</label>
          <JsonEditor
            value={schemaJson}
            onChange={setSchemaJson}
            rows={14}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Required fields (JSON array of strings)</label>
          <JsonEditor
            value={requiredFieldsJson}
            onChange={setRequiredFieldsJson}
            rows={3}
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
