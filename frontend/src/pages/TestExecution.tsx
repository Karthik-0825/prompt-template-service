import { Link, useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { agentsApi } from '../api/agents'
import JsonEditor from '../components/JsonEditor'

export default function TestExecution() {
  const { agentId } = useParams()
  const id = parseInt(agentId!, 10)
  const [inputJson, setInputJson] = useState('{\n  "invoice_raw": "INV-1001, Amount: $500",\n  "vendor": "ACME"\n}')
  const [useExamples, setUseExamples] = useState(true)
  const [result, setResult] = useState<Record<string, unknown> | null>(null)

  const { data: agent } = useQuery({
    queryKey: ['agent', id],
    queryFn: () => agentsApi.get(id),
    enabled: !!agentId,
  })

  const execute = useMutation({
    mutationFn: (body: { input_data: Record<string, unknown>; use_examples: boolean }) =>
      agentsApi.execute(id, body),
    onSuccess: (data) => {
      setResult({
        success: data.success,
        output_data: data.output_data ?? null,
        error_message: data.error_message ?? null,
        execution_log_id: data.execution_log_id ?? null,
        duration_ms: data.duration_ms ?? null,
        input_tokens: data.input_tokens ?? null,
        output_tokens: data.output_tokens ?? null,
        estimated_cost: data.estimated_cost ?? null,
      })
    },
  })

  const handleRun = () => {
    let inputData: Record<string, unknown> = {}
    try {
      inputData = JSON.parse(inputJson)
    } catch {
      setResult({ success: false, error_message: 'Invalid JSON input' })
      return
    }
    execute.mutate({ input_data: inputData, use_examples: useExamples })
  }

  if (!agent) return <div className="text-surface-500">Loading...</div>

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/agents/${id}`} className="text-primary-600 hover:underline">← Agent</Link>
        <h1 className="text-2xl font-semibold text-surface-900">Test Execution: {agent.name}</h1>
      </div>
      <p className="text-sm text-surface-600 mb-4">
        Runs the agent&apos;s active version with mock LLM. Input must match the version&apos;s input schema.
      </p>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Input (JSON)</label>
          <JsonEditor
            value={inputJson}
            onChange={setInputJson}
            rows={10}
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="ex"
            checked={useExamples}
            onChange={(e) => setUseExamples(e.target.checked)}
          />
          <label htmlFor="ex" className="text-sm font-medium text-surface-700">Include few-shot examples</label>
        </div>
        <button
          onClick={handleRun}
          disabled={execute.isPending}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {execute.isPending ? 'Running...' : 'Run'}
        </button>
        {result && (
          <div className="mt-6 p-4 bg-white rounded-xl border border-surface-200">
            <h2 className="font-medium text-surface-900 mb-2">Result</h2>
            <pre className="text-sm font-mono bg-surface-800 text-slate-200 p-4 rounded-lg overflow-auto max-h-96">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
