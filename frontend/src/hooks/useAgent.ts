import { useQuery } from '@tanstack/react-query'
import { agentsApi } from '../api/agents'

export function useAgent(agentId: number | undefined) {
  return useQuery({
    queryKey: ['agent', agentId],
    queryFn: () => agentsApi.get(agentId!),
    enabled: !!agentId,
  })
}
