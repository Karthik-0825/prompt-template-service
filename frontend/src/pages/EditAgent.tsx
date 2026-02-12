import { Link, useParams } from 'react-router-dom'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { agentsApi } from '../api/agents'

export default function EditAgent() {
  const { agentId } = useParams()
  const id = parseInt(agentId!, 10)
  const queryClient = useQueryClient()
  const { data: agent, isPending, error } = useQuery({
    queryKey: ['agent', id],
    queryFn: () => agentsApi.get(id),
    enabled: !!agentId,
  })
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [workflowType, setWorkflowType] = useState('')

  useEffect(() => {
    if (agent) {
      setName(agent.name)
      setDescription(agent.description ?? '')
      setWorkflowType(agent.workflow_type)
    }
  }, [agent])

  const update = useMutation({
    mutationFn: (payload: { name?: string; description?: string; workflow_type?: string }) =>
      agentsApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agent', id] })
      queryClient.invalidateQueries({ queryKey: ['agents'] })
    },
  })

  if (isPending || !agent) return <div className="text-surface-500">Loading...</div>
  if (error) return <div className="text-red-600">Error loading agent</div>

  const currentName = name || agent.name
  const currentDesc = description !== undefined ? description : (agent.description ?? '')
  const currentWorkflow = workflowType || agent.workflow_type

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/" className="text-primary-600 hover:underline">← Dashboard</Link>
        <h1 className="text-2xl font-semibold text-surface-900">{agent.name}</h1>
      </div>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          update.mutate({ name: currentName, description: currentDesc || undefined, workflow_type: currentWorkflow })
        }}
      >
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Name</label>
          <input
            type="text"
            value={currentName}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Description</label>
          <textarea
            value={currentDesc}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Workflow type</label>
          <input
            type="text"
            value={currentWorkflow}
            onChange={(e) => setWorkflowType(e.target.value)}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={update.isPending}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {update.isPending ? 'Saving...' : 'Save'}
          </button>
        </div>
      </form>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link to={`/agents/${id}/versions`} className="px-3 py-1.5 bg-surface-100 rounded-lg text-sm hover:bg-surface-200">
          Version History
        </Link>
        <Link to={`/agents/${id}/test`} className="px-3 py-1.5 bg-surface-100 rounded-lg text-sm hover:bg-surface-200">
          Test Execution
        </Link>
        <Link to={`/agents/${id}/logs`} className="px-3 py-1.5 bg-surface-100 rounded-lg text-sm hover:bg-surface-200">
          Execution Logs
        </Link>
      </div>
    </div>
  )
}
