import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useMutation } from '@tanstack/react-query'
import { LoginForm } from '../components/LoginForm'
import { authAPI } from '@/services/api/auth.api'
import { useAuthStore } from '@/stores/authStore'
import type { LoginRequest } from '@/types'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [error, setError] = useState<string>()

  const mutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authAPI.login(credentials).then(response => response.data),
    onSuccess: (data) => {
      login(data.access_token)
      navigate('/')
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Login failed. Please try again.')
    },
  })

  const handleSubmit = (data: LoginRequest) => {
    setError(undefined)
    mutation.mutate(data)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to Pokédex
          </h2>
        </div>
        <div className="bg-white py-8 px-6 shadow rounded-lg">
          <LoginForm
            onSubmit={handleSubmit}
            isLoading={mutation.isPending}
            error={error}
          />
        </div>
      </div>
    </div>
  )
}

