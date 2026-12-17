import { io } from 'socket.io-client';

export function createSocket(token) {
  return io(import.meta.env.VITE_SOCKET_URL || undefined, {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1200,
    reconnectionAttempts: 10,
  });
}
