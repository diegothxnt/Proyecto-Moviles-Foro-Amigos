// =========================================================
// Configuración de la app Express
// =========================================================
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const { manejadorErroresGlobal } = require('./src/intermediarios/manejoErrores');

const aplicacion = express();

// 🔥 FIX: Desactivar ETag para evitar respuestas 304 que Axios interpreta como error
aplicacion.set('etag', false);

aplicacion.use(
  helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })
);

aplicacion.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

aplicacion.use(express.json({ limit: '10mb' }));
aplicacion.use(express.urlencoded({ extended: true, limit: '10mb' }));
aplicacion.use(morgan('dev'));

// Archivos estáticos
aplicacion.use(
  '/archivos',
  express.static(path.join(__dirname, 'archivosSubidos'), {
    maxAge: '7d',
    immutable: true,
    etag: false,
  })
);

// Carpeta de pruebas (solo desarrollo) — sirve el HTML de test
if (process.env.NODE_ENV !== 'production') {
  aplicacion.use(
    '/pruebas',
    express.static(path.join(__dirname, 'pruebas'))
  );
}

// Health check
aplicacion.get('/api/salud', (_req, res) => {
  res.json({
    ok: true,
    datos: {
      mensaje: 'API funcionando',
      entorno: process.env.NODE_ENV || 'development',
      version: 'v1',
      hora: new Date().toISOString(),
    },
  });
});

// Rutas versionadas
aplicacion.use(
  '/api/v1/autenticacion',
  require('./src/rutas/autenticacionRutas')
);
aplicacion.use('/api/v1/usuarios', require('./src/rutas/usuarioRutas'));
aplicacion.use(
  '/api/v1/descubrimiento',
  require('./src/rutas/descubrimientoRutas')
);
aplicacion.use('/api/v1/chats', require('./src/rutas/chatRutas'));
aplicacion.use('/api/v1/mensajes', require('./src/rutas/mensajeRutas'));

// 404
aplicacion.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: {
      codigo: 'NO_ENCONTRADO',
      mensaje: `Ruta ${req.method} ${req.originalUrl} no existe`,
      detalles: [],
    },
  });
});

aplicacion.use(manejadorErroresGlobal);

module.exports = aplicacion;