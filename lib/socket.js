import { io } from 'socket.io-client';

let socket;

export function getSocket() {
  if (!socket) {
    socket = io({
      path: '/api/socketio',
      autoConnect: false,
    });
  }
  return socket;
}
