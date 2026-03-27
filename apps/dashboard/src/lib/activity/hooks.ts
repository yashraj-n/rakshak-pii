import { useQuery } from '@tanstack/react-query';
import { getJwt } from '@/lib/auth/token';
import { fetchActivityLogs } from './api';
import type { ActivityLog, ActivityLogsParams } from './types';

export function useActivityLogsQuery(params?: ActivityLogsParams) {
  return useQuery<ActivityLog[], Error>({
    queryKey: ['activity-logs', params],
    queryFn: async () => {
      const res = await fetchActivityLogs(params);
      return res.logs;
    },
    enabled: typeof window !== 'undefined' && !!getJwt(),
    staleTime: 30 * 1000,
    retry: false,
  });
}
