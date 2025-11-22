import axios, { type AxiosInstance } from "axios"

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

let apiClient: AxiosInstance | null = null

export function getApiClient(): AxiosInstance {
  if (!apiClient) {
    apiClient = axios.create({
      baseURL: BASE_URL,
      headers: {
        "Content-Type": "application/json",
      },
    })

    apiClient.interceptors.request.use((config) => {
      const token = typeof window !== "undefined" ? localStorage.getItem("auth-token") : null
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })

    apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem("auth-token")
          if (typeof window !== "undefined") window.location.href = "/login"
        } else if (error.response?.status === 429) {
          // Comportamento suspeito detectado - usuário bloqueado temporariamente
          const message = error.response.data?.message || "Acesso temporariamente bloqueado devido a atividade suspeita"
          
          // Exibir notificação de bloqueio
          if (typeof window !== "undefined") {
            // Usar toast se disponível, senão alert
            if (window.dispatchEvent) {
              const event = new CustomEvent('show-blocked-notification', { 
                detail: { message, blockedUntil: error.response.data?.blockedUntil } 
              })
              window.dispatchEvent(event)
            } else {
              alert(message)
            }
          }
        }
        return Promise.reject(error)
      },
    )
  }

  return apiClient
}
