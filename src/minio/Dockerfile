FROM minio/minio:latest

# Pasta de dados
VOLUME /data

# Porta API e Console
EXPOSE 9000 9001

# Comando padrão do servidor
ENTRYPOINT ["minio"]
CMD ["server", "/data", "--console-address", ":9001"]
