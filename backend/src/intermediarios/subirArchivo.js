// =========================================================
// Configuración de Multer + Cloudinary (Usando CLOUDINARY_URL)
// =========================================================
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// El SDK de Cloudinary detecta automáticamente la variable CLOUDINARY_URL
// y se configura solo. No necesitas poner cloudinary.config() aquí.

const almacenamientoCloudinary = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'amigos_app',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 800, crop: 'limit' }],
  },
});

const subirImagen = multer({
  storage: almacenamientoCloudinary,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

module.exports = { subirImagen, CARPETA: '' };