"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { getApiClient } from "@/lib/api"
import type { Portfolio, PortfoliosResponse } from "@/types/api"

export default function PortfoliosPage() {
  const router = useRouter()
  const [portfolios, setPortfolios] = useState<Portfolio[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")

  useEffect(() => {
    fetchPortfolios()
  }, [])

  const fetchPortfolios = async () => {
    try {
      setLoading(true)
      const api = getApiClient()
      const response = await api.get<PortfoliosResponse>("/api/portfolios")
      setPortfolios(response.data.data)
    } catch (err: any) {
      setError("Erro ao carregar portfolios")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const filtered = portfolios.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f6f3f1" }}>
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4" style={{ color: "#012c4e" }}>
            Portfolios
          </h1>
          <input
            type="text"
            placeholder="Buscar portfolio..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2"
          />
        </div>

        {loading && <p className="text-center text-gray-600">Carregando...</p>}

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

        {!loading && filtered.length === 0 && <p className="text-center text-gray-600">Nenhum portfolio encontrado</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <button
              key={p._id}
              onClick={() => router.push(`/portfolios/${p._id}`)}
              className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow p-6 text-left"
            >
              <h2 className="text-xl font-bold mb-2" style={{ color: "#012c4e" }}>
                {p.name}
              </h2>
              {p.description && <p className="text-gray-600 mb-4">{p.description}</p>}
              <p className="text-sm text-gray-500">Criado em {new Date(p.createdAt).toLocaleDateString("pt-BR")}</p>
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
