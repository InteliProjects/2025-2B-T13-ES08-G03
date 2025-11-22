# Multi-stage build para otimização de produção
# Stage 1: Build dependencies
FROM node:18-alpine AS builder

WORKDIR /app

# Copiar package files primeiro para melhor cache
COPY package*.json ./
RUN npm install --only=production && npm cache clean --force

# Stage 2: Development
FROM node:18-alpine AS development

WORKDIR /app

# Instalar dependências do sistema
RUN npm install -g nodemon && \
    apk add --no-cache netcat-openbsd curl bash

# Copiar package files
COPY package*.json ./

# Instalar todas as dependências (dev + prod)
RUN npm install && npm cache clean --force

# Copiar código fonte e entrypoint
COPY . .

# Dar permissão de execução para o entrypoint
RUN chmod +x docker-entrypoint.sh

# Expor porta 3000
EXPOSE 3000

# Health check endpoint
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Usar entrypoint personalizado
ENTRYPOINT ["./docker-entrypoint.sh"]

# Stage 3: Production
FROM node:18-alpine AS production

# Criar usuário não-root para segurança
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodeuser -u 1001

WORKDIR /app

# Copiar dependências de produção do builder
COPY --from=builder --chown=nodeuser:nodejs /app/node_modules ./node_modules

# Copiar código fonte
COPY --chown=nodeuser:nodejs . .

# Mudar para usuário não-root
USER nodeuser

# Expor porta 3000
EXPOSE 3000

# Health check otimizado para produção
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Comando para produção
CMD ["npm", "start"]
