import { io } from 'socket.io-client';
import { API_BASE } from './api';

let socket = null;

// Creates (or returns the existing) socket connection authenticated with
// the current user's JWT. Call disconnectSocket() on logout.
export function getSocket(token) {
  if (socket) return socket;
  socket = io(API_BASE || undefined, {
    auth: { token },
    autoConnect: true,
    withCredentials: false
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
