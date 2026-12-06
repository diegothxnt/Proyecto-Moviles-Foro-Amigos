// =========================================================
// Configuración de la app
// - Lee la URL desde EXPO_PUBLIC_API_URL (.env)
// - Si no existe, cae a localhost como fallback
// - Derivamos SOCKET_URL y ARCHIVOS_URL de la URL base
// =========================================================

// process.env.EXPO_PUBLIC_* lo inyecta Expo en tiempo de build
// desde el archivo .env de la raíz de movil/
const URL_BACKEND = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000';

export const API_URL = `${URL_BACKEND}/api/v1`;
export const SOCKET_URL = URL_BACKEND;
export const ARCHIVOS_URL = `${URL_BACKEND}/archivos`;

export const CLAVES_STORAGE = {
  TOKEN: 'amigos:token',
  USUARIO: 'amigos:usuario',
  TEMA: 'amigos:tema',
};

// Log para verificar en la consola de Expo qué URL está usando
// (útil para depurar "no conecta")
console.log('🌐 Backend configurado en:', URL_BACKEND);