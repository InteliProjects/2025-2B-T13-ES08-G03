"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { getApiClient } from "@/lib/api"
import type { Portfolio, Project, ProjectsResponse } from "@/types/api"

export default function PortfolioDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchData()
  }, [resolvedParams.id])

  const fetchData = async () => {
    try {
      setLoading(true)
      const api = getApiClient()

      const [pRes, prRes] = await Promise.all([
        api.get(`/api/portfolios/${resolvedParams.id}`),
        api.get<ProjectsResponse>(`/api/projects?portfolioId=${resolvedParams.id}`),
      ])

      setPortfolio(pRes.data.data)
      setProjects(prRes.data.data)
    } catch (err: any) {
      setError("Erro ao carregar dados")
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      Planejamento: "bg-blue-100 text-blue-800",
      Execução: "bg-yellow-100 text-yellow-800",
      Concluído: "bg-green-100 text-green-800",
      Cancelado: "bg-red-100 text-red-800",
    }
    return colors[status] || "bg-gray-100 text-gray-800"
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f6f3f1" }}>
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <button onClick={() => router.back()} className="hover:underline mb-6" style={{ color: "#012c4e" }}>
          Voltar
        </button>

        {loading && <p className="text-center text-gray-600">Carregando...</p>}

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

        {!loading && portfolio && (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2" style={{ color: "#012c4e" }}>
                {portfolio.name}
              </h1>
              {portfolio.description && <p className="text-gray-600">{portfolio.description}</p>}
            </div>

            <h2 className="text-2xl font-bold mb-4" style={{ color: "#012c4e" }}>
              Projetos
            </h2>

            {projects.length === 0 && <p className="text-gray-600">Nenhum projeto</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((proj) => (
                <button
                  key={proj._id}
                  onClick={() => router.push(`/projects/${proj._id}`)}
                  className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 text-left"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-bold" style={{ color: "#012c4e" }}>
                      {proj.name}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(proj.status)}`}>
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    Criado em {new Date(proj.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </button>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
