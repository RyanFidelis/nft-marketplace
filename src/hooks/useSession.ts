import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { User } from '../types';

export function normalizeUser(payload: unknown): User | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const candidate = 'user' in payload
    ? (payload as { user?: unknown }).user
    : payload;

  if (!candidate || typeof candidate !== 'object') {
    return null;
  }

  const value = candidate as Partial<User>;

  if (
    typeof value.id !== 'string' ||
    !value.id.trim()
  ) {
    return null;
  }

  return {
    id: value.id,
    name: typeof value.name === 'string' ? value.name : '',
    email: typeof value.email === 'string' ? value.email : '',
    avatar: typeof value.avatar === 'string' ? value.avatar : ''
  };
}

export function useSession() {
  return useQuery<User | null>({
    queryKey: ['session'],

    queryFn: async () => {
      const response = await api.get('/auth/session');
      return normalizeUser(response.data);
    },

    retry: false,

    staleTime: 30 * 1000,

    refetchOnWindowFocus: false
  });
}
