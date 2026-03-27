import { useMutation, useQuery } from '@tanstack/react-query';
import { login, register, fetchMe } from './api';
import { setJwt, getJwt } from './token';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  CurrentUser,
} from './types';

export function useLoginMutation() {
  return useMutation<LoginResponse, Error, LoginRequest>({
    mutationFn: login,
    onSuccess: (data) => {
      setJwt(data.token);
    },
  });
}

export function useRegisterMutation() {
  return useMutation<RegisterResponse, Error, RegisterRequest>({
    mutationFn: register,
  });
}

export function useCurrentUser() {
  return useQuery<CurrentUser, Error>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const res = await fetchMe();
      return res.user;
    },
    enabled: typeof window !== 'undefined' && !!getJwt(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
