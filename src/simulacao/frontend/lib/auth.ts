import { getApiClient } from "./api"
import type { LoginRequest, LoginResponse } from "@/types/api"

export async function login(credentials: LoginRequest): Promise<LoginResponse> {
  const api = getApiClient()
  const response = await api.post<LoginResponse>("/api/users/auth/login", credentials)

  if (response.data.data.accessToken) {
    localStorage.setItem("auth-token", response.data.data.accessToken)
    localStorage.setItem("user", JSON.stringify(response.data.data.user))
  }

  return response.data
}

export function logout() {
  localStorage.removeItem("auth-token")
  localStorage.removeItem("user")
}

export function getUser() {
  if (typeof window === "undefined") return null
  const user = localStorage.getItem("user")
  return user ? JSON.parse(user) : null
}

export function getToken() {
  if (typeof window === "undefined") return null
  return localStorage.getItem("auth-token")
}
