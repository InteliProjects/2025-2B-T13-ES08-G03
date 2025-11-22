"use client"

import { useState, useEffect, use, useRef } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/layout/header"
import { getApiClient } from "@/lib/api"
import { listProjectDocuments, uploadDocument, downloadDocument, deleteDocument, downloadFileFromBlob } from "@/lib/documents"
import type { Project, ProjectDetailResponse, UpdateProjectRequest, Document } from "@/types/api"

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<UpdateProjectRequest>({})
  const [documents, setDocuments] = useState<Document[]>([])
  const [loadingDocuments, setLoadingDocuments] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    loadProject()
    loadDocuments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const loadDocuments = async () => {
    try {
      setLoadingDocuments(true)
      const response = await listProjectDocuments(resolvedParams.id)
      setDocuments(response.data)
    } catch (err: any) {
      console.error("Erro ao carregar documentos:", err)
    } finally {
      setLoadingDocuments(false)
    }
  }

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validar tipo de arquivo
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ]

    if (!allowedTypes.includes(file.type)) {
      setError("Tipo de arquivo não permitido. Use PDF, XLSX ou DOCX")
      return
    }

    // Validar tamanho (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("Arquivo muito grande. Tamanho máximo: 10MB")
      return
    }

    try {
      setUploading(true)
      setError("")
      await uploadDocument(resolvedParams.id, file)
      await loadDocuments() // Recarregar lista
    } catch (err: any) {
      setError(err.response?.data?.message || "Erro ao fazer upload do arquivo")
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleDownload = async (fileName: string) => {
    try {
      const blob = await downloadDocument(resolvedParams.id, fileName)
      downloadFileFromBlob(blob, fileName)
    } catch (err: any) {
      setError("Erro ao fazer download do arquivo")
    }
  }

  const handleDelete = async (fileName: string) => {
    if (!confirm(`Tem certeza que deseja deletar o arquivo "${fileName}"?`)) {
      return
    }

    try {
      await deleteDocument(resolvedParams.id, fileName)
      await loadDocuments() // Recarregar lista
    } catch (err: any) {
      setError("Erro ao deletar arquivo")
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i]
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

            {/* Seção de Documentos */}
            <div className="border-t pt-6 mt-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold" style={{ color: "#012c4e" }}>
                  Documentos
                </h2>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.xlsx,.xls,.docx,.doc"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="px-4 py-2 rounded-lg font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ backgroundColor: "#012c4e" }}
                  >
                    {uploading ? "Enviando..." : "+ Adicionar Documento"}
                  </button>
                </div>
              </div>

              {loadingDocuments ? (
                <p className="text-gray-600 text-center py-4">Carregando documentos...</p>
              ) : documents.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Nenhum documento adicionado ainda.</p>
              ) : (
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <div
                      key={doc.name}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {doc.name.replace(/^\d+_/, "")}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatFileSize(doc.size)} •{" "}
                          {new Date(doc.lastModified).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleDownload(doc.name)}
                          className="px-3 py-1 text-sm rounded text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          Download
                        </button>
                        <button
                          onClick={() => handleDelete(doc.name)}
                          className="px-3 py-1 text-sm rounded text-red-600 hover:bg-red-50 transition-colors"
                        >
                          Deletar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
