"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import type { LoginRequest } from "@/types/api"

export default function LoginPage() {
  const router = useRouter()
  const { login, loading } = useAuth()
  const [credentials, setCredentials] = useState<LoginRequest>({
    emailOrUsername: "",
    password: "",
  })
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      console.log("Attempting login with credentials:", credentials)
      await login(credentials)
      console.log("Login successful, redirecting...")
      router.push("/portfolios")
    } catch (err: any) {
      console.error("Login failed:", err)
      setError(err.response?.data?.message || "Erro ao fazer login")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "#f6f3f1" }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2" style={{ color: "#012c4e" }}>
              Estação da Luz
            </h1>
            <p className="text-gray-600">Sistema de Gestão de Projetos</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "#012c4e" }}>
                Email ou Usuário
              </label>
              <input
                type="text"
                value={credentials.emailOrUsername}
                onChange={(e) => setCredentials({ ...credentials, emailOrUsername: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                placeholder="seu.email@empresa.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: "#012c4e" }}>
                Senha
              </label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 rounded-lg font-medium text-white disabled:opacity-50"
              style={{ backgroundColor: "#012c4e" }}
            >
              {loading ? "Autenticando..." : "Entrar"}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-600 text-sm mt-6">Acesso restrito ao sistema PMO Estação da Luz</p>
      </div>
    </div>
  )
}
