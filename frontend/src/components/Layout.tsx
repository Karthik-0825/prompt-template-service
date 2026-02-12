import { Outlet, Link, useParams } from 'react-router-dom'
import { useAgent } from '../hooks/useAgent'

const nav = [
  { to: '/', label: 'Dashboard' },
  { to: '/prompts', label: 'Prompt Templates' },
]

export default function Layout() {
  const { agentId } = useParams()
  const id = agentId ? parseInt(agentId, 10) : undefined
  const { data: agent } = useAgent(id)
  const versionId = agent?.active_version_id

  const agentNav = agentId
    ? [
      { to: `/agents/${agentId}`, label: 'Agent' },
      { to: `/agents/${agentId}/versions`, label: 'Versions' },
      ...(versionId
        ? [
          { to: `/agents/${agentId}/versions/${versionId}/prompt`, label: 'Prompt' },
          { to: `/agents/${agentId}/versions/${versionId}/llm`, label: 'LLM Config' },
          { to: `/agents/${agentId}/versions/${versionId}/input-schema`, label: 'Input Schema' },
          { to: `/agents/${agentId}/versions/${versionId}/output-schema`, label: 'Output Schema' },
          { to: `/agents/${agentId}/versions/${versionId}/examples`, label: 'Examples' },
        ]
        : []),
      { to: `/agents/${agentId}/test`, label: 'Test' },
      { to: `/agents/${agentId}/logs`, label: 'Logs' },
    ]
    : []

  return (
    <div className="min-h-screen flex bg-surface-50 text-surface-900">
      {/* Sidebar */}
      <aside className="w-64 bg-surface-900 text-white flex flex-col shrink-0 sticky top-0 h-screen shadow-2xl z-10">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <span className="text-white font-bold text-xl">P</span>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base leading-tight">Governance</span>
              <span className="text-[10px] text-primary-400 uppercase tracking-widest font-bold">Platform</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-6 overflow-y-auto">
          {/* Main Nav */}
          <div>
            <div className="text-[10px] text-surface-500 font-bold uppercase tracking-wider mb-2 px-3">Main</div>
            <div className="space-y-1">
              {nav.map(({ to, label }) => (
                <Link key={to} to={to} className="nav-link">
                  <svg className="w-5 h-5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Agent Context Nav */}
          {agentId && (
            <div className="animate-fade-in">
              <div className="text-[10px] text-surface-500 font-bold uppercase tracking-wider mb-2 px-3 flex items-center justify-between">
                <span>Agent Panel</span>
                <span className="text-primary-400">#{agentId}</span>
              </div>
              <div className="space-y-1">
                {agentNav.map(({ to, label }) => (
                  <Link key={to} to={to} className="nav-link text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500 opacity-40"></span>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-surface-800">
          <div className="flex items-center gap-3 px-3 py-2 bg-surface-800/50 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-400 to-pink-500 flex items-center justify-center font-bold text-xs">AD</div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs font-semibold truncate">Zubera Admin</span>
              <span className="text-[10px] text-surface-500">Free Tier</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-surface-200 bg-white/80 backdrop-blur-md sticky top-0 z-10 px-8 flex items-center justify-between">
          <div className="text-sm text-surface-400">
            {agentId ? (
              <span className="flex items-center gap-2">
                Agents <span className="opacity-40">/</span> <span className="text-surface-900 font-medium">{agent?.name || 'Loading...'}</span>
              </span>
            ) : 'Dashboard Overview'}
          </div>
          <div className="flex items-center gap-4">
            <div className="h-8 w-8 rounded-full bg-surface-100 flex items-center justify-center text-surface-600 hover:bg-surface-200 cursor-pointer transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v1m6 0H9" /></svg>
            </div>
          </div>
        </header>
        <div className="p-8 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
