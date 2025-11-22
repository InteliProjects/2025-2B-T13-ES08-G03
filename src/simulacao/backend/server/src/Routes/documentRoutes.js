const express = require('express');
const multer = require('multer');
const { DocumentController } = require('../Controllers');
const { authenticateToken } = require('../Middleware/auth');

const router = express.Router();
const documentController = new DocumentController();

// Configurar multer para armazenar arquivo em memória (buffer)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    // Tipos de arquivo permitidos
    const allowedMimeTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/msword', // .doc
      'application/pdf' // .pdf
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de arquivo não permitido. Tipos permitidos: .xlsx, .docx, .pdf'), false);
    }
  }
});

// Rotas de documentos
// POST /api/projects/:id/documents - Upload de documento
router.post(
  '/:id/documents',
  authenticateToken,
  upload.single('file'),
  documentController.uploadDocument
);

// GET /api/projects/:id/documents - Listar documentos
router.get(
  '/:id/documents',
  authenticateToken,
  documentController.listDocuments
);

// GET /api/projects/:id/documents/:fileName/download - Download de documento
router.get(
  '/:id/documents/:fileName/download',
  authenticateToken,
  documentController.downloadDocument
);

// DELETE /api/projects/:id/documents/:fileName - Deletar documento
router.delete(
  '/:id/documents/:fileName',
  authenticateToken,
  documentController.deleteDocument
);

module.exports = router;

