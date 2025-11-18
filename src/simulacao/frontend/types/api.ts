export interface User {
  id: string
  username: string
  email: string
  name: string
  role: "pmo_admin" | "project_manager" | "guest"
}

export interface LoginRequest {
  emailOrUsername: string
  password: string
}

export interface LoginResponse {
  success: boolean
  message: string
  data: {
    user: User
    accessToken: string
    refreshToken: string
    expiresIn: string
  }
  timestamp: string
}

export interface Portfolio {
  _id: string
  name: string
  description?: string
  ownerId: string
  createdAt: string
  updatedAt: string
}

export interface PortfoliosResponse {
  success: boolean
  message: string
  data: Portfolio[]
  pagination: {
    current: number
    pages: number
    total: number
    limit: number
  }
  timestamp: string
}

export interface Project {
  _id: string
  name: string
  portfolioId: string
  managerId: string
  status: "Planejamento" | "Execução" | "Concluído" | "Cancelado"
  tapData?: Record<string, any>
  accessControl: {
    team: string[]
    isPublic: boolean
  }
  createdAt: string
  updatedAt: string
}

export interface ProjectsResponse {
  success: boolean
  message: string
  data: Project[]
  pagination: {
    current: number
    pages: number
    total: number
    limit: number
  }
  timestamp: string
}

export interface ProjectDetailResponse {
  success: boolean
  message: string
  data: Project
  timestamp: string
}

export interface UpdateProjectRequest {
  name?: string
  status?: "Planejamento" | "Execução" | "Concluído" | "Cancelado"
  tapData?: Record<string, any>
}

export interface Document {
  name: string
  size: number
  lastModified: string
  etag: string
}

export interface DocumentsResponse {
  success: boolean
  message: string
  data: Document[]
  timestamp: string
}

export interface UploadDocumentResponse {
  success: boolean
  message: string
  data: {
    fileName: string
    originalName: string
    size: number
    mimeType: string
    path: string
    uploadedAt: string
  }
  timestamp: string
}
