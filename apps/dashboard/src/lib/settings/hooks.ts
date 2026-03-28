import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getJwt } from '@/lib/auth/token';
import { fetchSettings, updateSettings, triggerManualDigest } from './api';
import type { Settings, UpdateSettingsRequest, SettingsResponse } from './types';

const SETTINGS_QUERY_KEY = ['settings'];

export function useSettingsQuery() {
  return useQuery<Settings, Error>({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: async () => {
      const res = await fetchSettings();
      return res.settings;
    },
    enabled: typeof window !== 'undefined' && !!getJwt(),
    staleTime: 60 * 1000,
    retry: false,
  });
}

export function useUpdateSettingsMutation() {
  const queryClient = useQueryClient();

  return useMutation<SettingsResponse, Error, UpdateSettingsRequest>({
    mutationFn: updateSettings,
    onSuccess: (data) => {
      queryClient.setQueryData<Settings>(SETTINGS_QUERY_KEY, data.settings);
    },
  });
}

export function useTriggerManualDigestMutation() {
  return useMutation({
    mutationFn: triggerManualDigest,
  });
}
