#!/bin/bash
# Entrypoint simplificado para o servidor Node.js

echo "🚀 Iniciando PMO Backend Server..."

# Aguardar dependências estarem prontas
echo "⏳ Aguardando MongoDB e Redis..."
while ! nc -z backend-mongodb 27017 || ! nc -z backend-redis 6379; do
  sleep 2
done
echo "✅ Dependências prontas!"

# Executar seeding se necessário (será verificado internamente no código)
echo "🌱 Executando inicialização automática..."
node seed.js

echo "🎯 Iniciando servidor..."
exec npm run dev