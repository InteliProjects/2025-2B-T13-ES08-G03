# Multi-stage build para otimização de produção
# Stage 1: Build dependencies
FROM node:20-alpine AS builder

WORKDIR /app

# Copiar package files primeiro para melhor cache
COPY package*.json ./
RUN npm install --only=production --legacy-peer-deps && npm cache clean --force

# Stage 2: Development
FROM node:20-alpine AS development

WORKDIR /app

# Instalar dependências do sistema
RUN apk add --no-cache curl bash

# Copiar package files
COPY package*.json ./

# Instalar todas as dependências (dev + prod)
# Usando --legacy-peer-deps para resolver conflitos de dependências (React 19 vs vaul)
RUN npm install --legacy-peer-deps && npm cache clean --force

# Copiar código fonte
COPY . .

# Expor porta 8000
EXPOSE 8000

# Health check endpoint
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8000 || exit 1

# Comando para desenvolvimento
CMD ["npm", "run", "dev"]

# Stage 3: Production
FROM node:20-alpine AS production

# Criar usuário não-root para segurança
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodeuser -u 1001

WORKDIR /app

# Copiar package files
COPY package*.json ./

# Instalar dependências de produção
RUN npm install --only=production --legacy-peer-deps && npm cache clean --force

# Build da aplicação Next.js
COPY --chown=nodeuser:nodejs . .
RUN npm run build

# Mudar para usuário não-root
USER nodeuser

# Expor porta 8000
EXPOSE 8000

# Health check otimizado para produção
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8000 || exit 1

# Comando para produção
CMD ["npm", "start"]
