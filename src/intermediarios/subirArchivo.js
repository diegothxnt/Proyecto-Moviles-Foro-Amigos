// =========================================================
// Configuración de Multer para subida de imágenes
// - Guarda en backend/archivosSubidos/
// - Nombres únicos con timestamp + random
// - Solo jpg / jpeg / png / webp, máx 5 MB
// =========================================================
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const CARPETA = path.join(__dirname, '..', '..', 'archivosSubidos');

// Asegurar que la carpeta existe al arrancar
if (!fs.existsSync(CARPETA)) {
  fs.mkdirSync(CARPETA, { recursive: true });
}

const almacenamientoDisco = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, CARPETA),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const nombreUnico = `${Date.now()}-${crypto
      .randomBytes(8)
      .toString('hex')}${extension}`;
    cb(null, nombreUnico);
  },
});

function filtroImagenes(_req, file, cb) {
  const regexPermitidos = /jpeg|jpg|png|webp/;
  const extensionOk = regexPermitidos.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimeOk = regexPermitidos.test(file.mimetype);
  if (extensionOk && mimeOk) return cb(null, true);
  cb(new Error('Solo se permiten imágenes JPG, PNG o WEBP'));
}

const subirImagen = multer({
  storage: almacenamientoDisco,
  fileFilter: filtroImagenes,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

module.exports = { subirImagen, CARPETA };