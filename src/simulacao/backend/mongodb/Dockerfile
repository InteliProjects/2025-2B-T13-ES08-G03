# Dockerfile MongoDB customizado para o projeto
FROM mongo:7.0                                                                      

# Definir variáveis de ambiente padrão
ENV MONGO_INITDB_ROOT_USERNAME=admin
ENV MONGO_INITDB_ROOT_PASSWORD=password
ENV MONGO_INITDB_DATABASE=pmo_estacao_luz

# Criar diretórios para dados e configuração
RUN mkdir -p /data/db /data/configdb

# Copiar script de inicialização se necessário
# COPY init-scripts/ /docker-entrypoint-initdb.d/

# Configurar permissões
RUN chown -R mongodb:mongodb /data/db /data/configdb

# Health check para MongoDB
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD echo 'db.adminCommand("ping").ok' | mongosh localhost:27017/test --quiet || exit 1

# Expor porta padrão do MongoDB
EXPOSE 27017

# Usar entrypoint padrão do MongoDB
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["mongod"]
