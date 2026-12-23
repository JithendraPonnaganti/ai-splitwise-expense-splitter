import { io } from 'socket.io-client'
// Backend runs on port 5000 (Socket.io is not proxied by Vite)
export const socket = io('http://localhost:5000', { autoConnect: true })
