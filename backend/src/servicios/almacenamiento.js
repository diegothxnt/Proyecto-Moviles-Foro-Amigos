// =========================================================
// Helper para eliminar archivos del disco
// =========================================================
const path = require('path');
const fs = require('fs/promises');

const CARPETA = path.join(__dirname, '..', '..', 'archivosSubidos');

async function eliminarArchivo(nombreArchivo) {
  if (!nombreArchivo) return;
  
  // 🔥 FIX: Si es una URL de Cloudinary, no intentamos borrarla del disco local.
  // Cloudinary se encarga de gestionarlo o simplemente se ignora.
  if (nombreArchivo.startsWith('http')) return; 

  try {
    await fs.unlink(path.join(CARPETA, nombreArchivo));
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn(`⚠️  No se pudo eliminar "${nombreArchivo}":`, err.message);
    }
  }
}

module.exports = { eliminarArchivo };