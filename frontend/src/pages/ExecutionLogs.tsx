import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { agentsApi } from '../api/agents'

export default function ExecutionLogs() {
  const { agentId } = useParams()
  const id = parseInt(agentId!, 10)
  const { data: agent } = useQuery({
    queryKey: ['agent', id],
    queryFn: () => agentsApi.get(id),
    enabled: !!agentId,
  })
  const { data: logsData } = useQuery({
    queryKey: ['agent-logs', id],
    queryFn: () => agentsApi.logs(id, { limit: 50 }),
    enabled: !!agentId,
  })
  const logs = logsData?.logs ?? []

  if (!agent) return <div className="text-surface-500">Loading...</div>

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 leading-tight">Audit Logs</h1>
          <p className="text-sm text-surface-500 mt-1">Execution history for {agent.name}</p>
        </div>
        <Link to={`/agents/${id}/test`} className="btn-primary">Execute New</Link>
      </div>

      <div className="bg-white border border-surface-200 rounded-3xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-50 border-b border-surface-200">
              <th className="px-6 py-4 text-[10px] font-bold text-surface-400 uppercase tracking-widest">Status / ID</th>
              <th className="px-6 py-4 text-[10px] font-bold text-surface-400 uppercase tracking-widest">Time</th>
              <th className="px-6 py-4 text-[10px] font-bold text-surface-400 uppercase tracking-widest text-right">Performance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100 italic">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-surface-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className={`w-2 h-2 rounded-full ${log.success ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,44,44,-0.4)]'}`}></span>
                    <span className="font-mono text-xs font-bold text-surface-900 tracking-tighter">#{log.id}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-surface-700">{new Date(log.executed_at).toLocaleTimeString()}</div>
                  <div className="text-[10px] text-surface-400 font-bold uppercase">{new Date(log.executed_at).toLocaleDateString()}</div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="text-sm font-bold text-surface-900">{log.duration_ms || 0}ms</div>
                  <div className="text-[10px] text-surface-400 font-mono">0.0024 tokens/ms</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && (
          <div className="px-6 py-12 text-center text-surface-400 italic text-sm">
            No execution logs recorded yet.
          </div>
        )}
      </div>
    </div>
  )
}
