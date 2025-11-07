import { useQuery } from '@tanstack/react-query'
import { authAPI } from './api/auth.api'

const STALE_TIME = 5 * 60 * 1000 // 5 minutes
const GC_TIME = 30 * 60 * 1000 // 30 minutes

// Query keys
export const authKeys = {
  all: ['auth'] as const,
  login: () => [...authKeys.all, 'login'] as const,
}

// Queries
export const useLogin = () => {
  return useQuery({
    queryKey: authKeys.login(),
    queryFn: () => authAPI.login({ username: '', password: '' }).then(response => response.data),
    enabled: false,
    staleTime: STALE_TIME,
    gcTime: GC_TIME,
  })
}

