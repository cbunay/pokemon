import { axiosInstance } from './config/axiosInstance'
import type { LoginRequest, LoginResponse } from '@/types'

const BASE_URL = '/auth'

export const authAPI = {
  login: (credentials: LoginRequest) =>
    axiosInstance.post<LoginResponse>(`${BASE_URL}/login`, credentials),
}

