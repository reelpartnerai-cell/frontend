'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';

export const ME_KEY = ['auth', 'me'] as const;

/** The current admin (null when signed out). Session state is owned by the server's HTTP-only cookies. */
export function useAuth() {
  const query = useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        return (await authService.me()).user;
      } catch (e) {
        if (e && typeof e === 'object' && 'status' in e && (e as { status: number }).status === 401) return null;
        throw e;
      }
    },
    staleTime: 60_000,
    retry: false,
  });
  return { user: query.data ?? null, isLoading: query.isLoading, error: query.error };
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => authService.login(email, password),
    onSuccess: ({ user }) => qc.setQueryData(ME_KEY, user),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      qc.clear();
      router.replace('/admin/login');
    },
  });
}
