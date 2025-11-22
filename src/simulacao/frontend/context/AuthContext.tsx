"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { User, LoginRequest } from "@/types/api"
import { login as apiLogin, logout as apiLogout, getUser, getToken } from "@/lib/auth"

interface AuthContextType {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = getUser()
    setUser(storedUser)
    setLoading(false)
  }, [])

  const handleLogin = async (credentials: LoginRequest) => {
    setLoading(true)
    try {
      const response = await apiLogin(credentials)
      console.log("Login response:", response)
      console.log("User data:", response.data.user)
      setUser(response.data.user)
      
      // Também salvar o token no cookie para o middleware
      if (typeof window !== "undefined") {
        document.cookie = `auth-token=${response.data.accessToken}; path=/; max-age=86400`
      }
      
      console.log("User set successfully")
    } catch (error) {
      console.error("Login error:", error)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    apiLogout()
    setUser(null)
    // Também limpar o cookie
    if (typeof window !== "undefined") {
      document.cookie = "auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user && !!getToken(),
        login: handleLogin,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider")
  }
  return context
}
