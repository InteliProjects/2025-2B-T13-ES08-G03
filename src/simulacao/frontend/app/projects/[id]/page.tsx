"use client"

import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { getApiClient } from "@/lib/api"
import type { Project, ProjectDetailResponse, UpdateProjectRequest } from "@/types/api"

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<UpdateProjectRequest>({})

  useEffect(() => {
    loadProject()
  }, [resolvedParams.id])

  const loadProject = async () => {
    try {
      setLoading(true)
      const api = getApiClient()
      const res = await api.get<ProjectDetailResponse>(`/api/projects/${resolvedParams.id}`)
      setProject(res.data.data)
      setData({
        name: res.data.data.name,
        status: res.data.data.status,
      })
    } catch (err: any) {
      setError("Erro ao carregar projeto")
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const api = getApiClient()
      const res = await api.put<ProjectDetailResponse>(`/api/projects/${resolvedParams.id}`, data)
      setProject(res.data.data)
      setEditing(false)
    } catch (err: any) {
      setError("Erro ao salvar")
    } finally {
      setSaving(false)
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

      <main className="max-w-4xl mx-auto px-4 py-8">
        <button onClick={() => router.back()} className="hover:underline mb-6" style={{ color: "#012c4e" }}>
          Voltar
        </button>

        {loading && <p className="text-center text-gray-600">Carregando...</p>}

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

        {!loading && project && (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <div className="flex items-start justify-between mb-6">
              <div>
                {editing ? (
                  <input
                    type="text"
                    value={data.name || ""}
                    onChange={(e) => setData({ ...data, name: e.target.value })}
                    className="text-3xl font-bold border-2 rounded px-2 py-1"
                    style={{ borderColor: "#012c4e", color: "#012c4e" }}
                  />
                ) : (
                  <h1 className="text-3xl font-bold" style={{ color: "#012c4e" }}>
                    {project.name}
                  </h1>
                )}
              </div>
              <button
                onClick={() => {
                  if (editing) {
                    handleSave()
                  } else {
                    setEditing(true)
                  }
                }}
                disabled={saving}
                className="px-4 py-2 rounded-lg font-medium text-white disabled:opacity-50"
                style={{ backgroundColor: "#012c4e" }}
              >
                {editing ? "Salvar" : "Editar"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-2">Status</h3>
                {editing ? (
                  <select
                    value={data.status || project.status}
                    onChange={(e) => setData({ ...data, status: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option>Planejamento</option>
                    <option>Execução</option>
                    <option>Concluído</option>
                    <option>Cancelado</option>
                  </select>
                ) : (
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.status)}`}
                  >
                    {project.status}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-2">Data de Criação</h3>
                <p className="text-gray-800">{new Date(project.createdAt).toLocaleDateString("pt-BR")}</p>
              </div>
            </div>

            {project.tapData && Object.keys(project.tapData).length > 0 && (
              <div className="border-t pt-6">
                <h2 className="text-xl font-bold mb-4" style={{ color: "#012c4e" }}>
                  Dados do TAP
                </h2>
                <div className="bg-gray-50 rounded p-4">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                    {JSON.stringify(project.tapData, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
