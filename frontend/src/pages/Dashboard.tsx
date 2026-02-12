import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { agentsApi } from '../api/agents'

export default function Dashboard() {
  const { data, isPending, error } = useQuery({
    queryKey: ['agents'],
    queryFn: () => agentsApi.list({ limit: 100 }),
  })

  if (isPending) return <div className="text-surface-500">Loading agents...</div>
  if (error) return <div className="text-red-600">Error: {String(error)}</div>

  const agents = data?.agents ?? []

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold text-surface-900 tracking-tight">Agent Workspace</h1>
          <p className="text-surface-500 mt-1">Manage and govern your LLM agent configurations.</p>
        </div>
        <Link to="/agents/new" className="btn-primary flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          Create Agent
        </Link>
      </div>

      {/* Stats row or similar overview can go here */}
      {agents.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          {[
            { label: 'Total Agents', value: agents.length, icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
            { label: 'Active Versions', value: agents.filter(a => !!a.active_version_id).length, icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
            { label: 'Avg Execution', value: '1.2s', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
            { label: 'Est. Cost', value: '$0.00', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
          ].map((stat, i) => (
            <div key={i} className="p-6 bg-white rounded-2xl border border-surface-200 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={stat.icon} /></svg>
              </div>
              <div>
                <div className="text-[10px] text-surface-400 font-bold uppercase tracking-wider">{stat.label}</div>
                <div className="text-xl font-bold text-surface-900">{stat.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => (
          <Link
            key={agent.id}
            to={`/agents/${agent.id}`}
            className="group relative block p-6 bg-white rounded-3xl border border-surface-200 hover:border-primary-400 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </div>
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-surface-50 flex items-center justify-center text-xl group-hover:bg-primary-50 transition-colors">
                {agent.workflow_type.includes('Finance') ? '💰' : '🤖'}
              </div>
              <div>
                <h2 className="font-bold text-surface-900 text-lg leading-tight group-hover:text-primary-600 transition-colors">{agent.name}</h2>
                <div className="text-[10px] text-surface-400 font-bold uppercase mt-1 tracking-tighter">{agent.workflow_type}</div>
              </div>
            </div>
            <p className="text-sm text-surface-500 line-clamp-2 min-h-[40px]">
              {agent.description || 'No description provided for this governance agent.'}
            </p>
            <div className="mt-6 pt-6 border-t border-surface-50 flex items-center justify-between text-xs font-medium">
              <div className="flex items-center gap-1.5 text-surface-400">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Updated {new Date(agent.updated_at).toLocaleDateString()}
              </div>
              {agent.active_version_id ? (
                <span className="text-primary-600 bg-primary-50 px-2 py-1 rounded-full">Active</span>
              ) : (
                <span className="text-surface-400 bg-surface-50 px-2 py-1 rounded-full italic">No active version</span>
              )}
            </div>
          </Link>
        ))}
      </div>
      {agents.length === 0 && (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-surface-300">
          <div className="mb-4 text-4xl">🌵</div>
          <h3 className="font-bold text-surface-900">No agents found</h3>
          <p className="text-surface-500 mt-1 max-w-sm mx-auto">Create your first agent to start configuring prompts and governing behaviors.</p>
          <Link to="/agents/new" className="btn-primary inline-flex mt-6">Create Agent</Link>
        </div>
      )}
    </div>
  )
}
