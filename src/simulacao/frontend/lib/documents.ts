import { getApiClient } from "./api"
import type { DocumentsResponse, UploadDocumentResponse } from "@/types/api"

/**
 * Listar documentos de um projeto
 */
export async function listProjectDocuments(projectId: string): Promise<DocumentsResponse> {
  const api = getApiClient()
  const response = await api.get<DocumentsResponse>(`/api/projects/${projectId}/documents`)
  return response.data
}

/**
 * Upload de documento para um projeto
 */
export async function uploadDocument(
  projectId: string,
  file: File
): Promise<UploadDocumentResponse> {
  const api = getApiClient()
  const formData = new FormData()
  formData.append("file", file)

  const response = await api.post<UploadDocumentResponse>(
    `/api/projects/${projectId}/documents`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  )
  return response.data
}

/**
 * Download de documento
 */
export async function downloadDocument(projectId: string, fileName: string): Promise<Blob> {
  const api = getApiClient()
  const response = await api.get(
    `/api/projects/${projectId}/documents/${encodeURIComponent(fileName)}/download`,
    {
      responseType: "blob",
    }
  )
  return response.data
}

/**
 * Deletar documento
 */
export async function deleteDocument(projectId: string, fileName: string): Promise<void> {
  const api = getApiClient()
  await api.delete(`/api/projects/${projectId}/documents/${encodeURIComponent(fileName)}`)
}

/**
 * Helper para fazer download do arquivo no navegador
 */
export function downloadFileFromBlob(blob: Blob, fileName: string) {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

