// =========================================================
// Cliente Socket.io con JWT en el handshake
// =========================================================
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../utilidades/constantes';

let socket = null;

export function conectarSocket(token) {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => console.log('🔌 Socket conectado:', socket.id));
  socket.on('connect_error', (err) => console.warn('❌ Socket error:', err.message));
  socket.on('disconnect', (reason) => console.log('🔌 Socket desconectado:', reason));

  return socket;
}

export function desconectarSocket() {
  if (socket) {
    socket.removeAllListeners(); // 🔥 FIX: Eliminamos todos los listeners para evitar fugas
    socket.disconnect();
    socket = null;
  }
}

export function obtenerSocket() {
  return socket;
}