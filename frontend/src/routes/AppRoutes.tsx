import { createBrowserRouter, Navigate } from 'react-router'
import { useAuthStore } from '@/stores/authStore'
import LoginPage from '@/features/auth/pages/LoginPage'

// Wrapper components for route protection
const LoginRoute = () => {
  const { isAuthenticated } = useAuthStore()
  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }
  return <LoginPage />
}

const ProtectedRoute = ({ Component }: { Component: React.ComponentType }) => {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <Component />
}

export const router = createBrowserRouter([
  {
    path: '/login',
    Component: LoginRoute,
  },
  {
    path: '/',
    lazy: () => import('@/features/pokemons/pages/HomePage').then((m) => ({
      Component: () => <ProtectedRoute Component={m.HomePage} />,
    })),
  },
  {
    path: '/pokemon/:name',
    lazy: () => import('@/features/pokemons/pages/PokemonDetailPage').then((m) => ({
      Component: () => <ProtectedRoute Component={m.default} />,
    })),
  },
])
