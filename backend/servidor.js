// =========================================================
// Arranque del servidor HTTP + Socket.io
// =========================================================
require('dotenv').config();
const http = require('http');
const aplicacion = require('./aplicacion');
const { conectarBaseDatos } = require('./src/configuracion/baseDatos');
const { validarVariables } = require('./src/configuracion/variablesEntorno');
const { inicializarSockets } = require('./src/servicios/sockets');

async function iniciar() {
  try {
    validarVariables();
    await conectarBaseDatos();

    const servidorHttp = http.createServer(aplicacion);
    inicializarSockets(servidorHttp);

    const PUERTO = process.env.PUERTO || 4000;
    servidorHttp.listen(PUERTO, () => {
      console.log(`🚀 Servidor escuchando en el puerto ${PUERTO}`);
      console.log(`🔌 Socket.io listo en ws://localhost:${PUERTO}`);
    });
  } catch (error) {
    console.error('Error al iniciar:', error.message);
    process.exit(1);
  }
}

iniciar();