const Minio = require('minio');
const config = require('./config');

// Criar cliente MinIO
const minioClient = new Minio.Client({
  endPoint: config.minio.endpoint,
  port: config.minio.port,
  useSSL: config.minio.useSSL,
  accessKey: config.minio.accessKey,
  secretKey: config.minio.secretKey
});

// Verificar se bucket existe, se não, criar
const ensureBucketExists = async () => {
  try {
    const bucketExists = await minioClient.bucketExists(config.minio.bucketName);
    
    if (!bucketExists) {
      console.log(`📦 Criando bucket ${config.minio.bucketName}...`);
      await minioClient.makeBucket(config.minio.bucketName, 'us-east-1');
      console.log(`✅ Bucket ${config.minio.bucketName} criado com sucesso`);
    } else {
      console.log(`✅ Bucket ${config.minio.bucketName} já existe`);
    }
  } catch (error) {
    console.error('❌ Erro ao verificar/criar bucket:', error);
    throw error;
  }
};

// Criar path para um projeto (pasta dentro do bucket)
const createProjectPath = async (projectId) => {
  try {
    const projectPath = `projects/${projectId}/`;
    
    // No MinIO, não há "pastas" reais, mas podemos criar um objeto vazio para representar a pasta
    // Ou simplesmente garantir que o path existe quando fazemos upload
    // Vamos criar um arquivo .keep para garantir que o path existe
    const objectName = `${projectPath}.keep`;
    
    // Verificar se já existe
    try {
      await minioClient.statObject(config.minio.bucketName, objectName);
      console.log(`✅ Path do projeto ${projectId} já existe`);
    } catch (err) {
      // Se não existe, criar
      const buffer = Buffer.from('Project folder');
      await minioClient.putObject(config.minio.bucketName, objectName, buffer, {
        'Content-Type': 'text/plain'
      });
      console.log(`✅ Path do projeto ${projectId} criado: ${projectPath}`);
    }
    
    return projectPath;
  } catch (error) {
    console.error(`❌ Erro ao criar path do projeto ${projectId}:`, error);
    throw error;
  }
};

// Upload de arquivo
const uploadFile = async (projectId, fileName, fileBuffer, contentType, metadata = {}) => {
  try {
    const projectPath = `projects/${projectId}/`;
    const objectName = `${projectPath}${fileName}`;
    const normalizedMetadata = Object.entries(metadata || {}).reduce((acc, [key, value]) => {
      if (value !== undefined && value !== null) {
        acc[key] = value;
      }
      return acc;
    }, {});
    
    await minioClient.putObject(
      config.minio.bucketName,
      objectName,
      fileBuffer,
      fileBuffer.length,
      {
        'Content-Type': contentType,
        ...normalizedMetadata
      }
    );
    
    console.log(`✅ Arquivo ${fileName} enviado para ${objectName}`);
    return {
      objectName,
      path: objectName,
      bucket: config.minio.bucketName
    };
  } catch (error) {
    console.error(`❌ Erro ao fazer upload do arquivo ${fileName}:`, error);
    throw error;
  }
};

// Download de arquivo
const downloadFile = async (projectId, fileName) => {
  try {
    const objectName = `projects/${projectId}/${fileName}`;
    const [stat, dataStream] = await Promise.all([
      minioClient.statObject(config.minio.bucketName, objectName),
      minioClient.getObject(config.minio.bucketName, objectName)
    ]);
    
    return {
      stream: dataStream,
      metaData: stat.metaData || {},
      contentType: stat.metaData?.['content-type'] || stat.metaData?.['Content-Type'] || stat?.contentType
    };
  } catch (error) {
    console.error(`❌ Erro ao fazer download do arquivo ${fileName}:`, error);
    throw error;
  }
};

// Listar arquivos de um projeto
const listProjectFiles = async (projectId) => {
  try {
    const projectPath = `projects/${projectId}/`;
    const objectsList = [];
    
    const stream = minioClient.listObjects(config.minio.bucketName, projectPath, true);
    
    return new Promise((resolve, reject) => {
      const files = [];
      
      stream.on('data', (obj) => {
        // Ignorar o arquivo .keep
        if (!obj.name.endsWith('.keep')) {
          files.push({
            name: obj.name.replace(projectPath, ''),
            size: obj.size,
            lastModified: obj.lastModified,
            etag: obj.etag
          });
        }
      });
      
      stream.on('end', () => {
        resolve(files);
      });
      
      stream.on('error', (err) => {
        reject(err);
      });
    });
  } catch (error) {
    console.error(`❌ Erro ao listar arquivos do projeto ${projectId}:`, error);
    throw error;
  }
};

// Deletar arquivo
const deleteFile = async (projectId, fileName) => {
  try {
    const objectName = `projects/${projectId}/${fileName}`;
    await minioClient.removeObject(config.minio.bucketName, objectName);
    console.log(`✅ Arquivo ${fileName} deletado`);
    return true;
  } catch (error) {
    console.error(`❌ Erro ao deletar arquivo ${fileName}:`, error);
    throw error;
  }
};

// Obter URL pré-assinada para download (opcional, para acesso direto)
const getPresignedUrl = async (projectId, fileName, expiry = 24 * 60 * 60) => {
  try {
    const objectName = `projects/${projectId}/${fileName}`;
    const url = await minioClient.presignedGetObject(
      config.minio.bucketName,
      objectName,
      expiry
    );
    return url;
  } catch (error) {
    console.error(`❌ Erro ao gerar URL pré-assinada para ${fileName}:`, error);
    throw error;
  }
};

// Inicializar MinIO (chamar no startup do servidor)
const initializeMinIO = async () => {
  try {
    console.log('🔄 Inicializando MinIO...');
    console.log(`📍 Endpoint: ${config.minio.endpoint}:${config.minio.port}`);
    
    await ensureBucketExists();
    console.log('✅ MinIO inicializado com sucesso');
  } catch (error) {
    console.error('❌ Erro ao inicializar MinIO:', error);
    throw error;
  }
};

module.exports = {
  minioClient,
  initializeMinIO,
  createProjectPath,
  uploadFile,
  downloadFile,
  listProjectFiles,
  deleteFile,
  getPresignedUrl
};
