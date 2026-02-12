import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { agentsApi } from '../api/agents'

export default function CreateAgent() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [workflowType, setWorkflowType] = useState('')

  const create = useMutation({
    mutationFn: () =>
      agentsApi.create({ name, description: description || undefined, workflow_type: workflowType }),
    onSuccess: (agent) => {
      queryClient.invalidateQueries({ queryKey: ['agents'] })
      navigate(`/agents/${agent.id}`)
    },
  })

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold text-surface-900 mb-6">Create Agent</h1>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          create.mutate()
        }}
      >
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-surface-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1">Workflow type</label>
          <input
            type="text"
            value={workflowType}
            onChange={(e) => setWorkflowType(e.target.value)}
            placeholder="e.g. invoice_analysis, vendor_risk"
            className="w-full px-3 py-2 border border-surface-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            required
          />
        </div>
        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={create.isPending}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {create.isPending ? 'Creating...' : 'Create'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-4 py-2 border border-surface-200 rounded-lg hover:bg-surface-100"
          >
            Cancel
          </button>
        </div>
        {create.isError && (
          <p className="text-red-600 text-sm">{String(create.error)}</p>
        )}
      </form>
    </div>
  )
}
