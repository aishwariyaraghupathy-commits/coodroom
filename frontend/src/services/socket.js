import { io } from 'socket.io-client'

let socket

export function getSocket() {
  if (socket?.connected) return socket

  socket = io(import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000', {
    auth: { token: localStorage.getItem('coderoom_token') },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 500,
    reconnectionDelayMax: 5000,
  })
  return socket
}

export function disconnectSocket() {
  socket?.disconnect()
  socket = undefined
}
