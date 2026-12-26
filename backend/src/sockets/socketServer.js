import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import Room from '../models/Room.js'

const rooms = new Map()

function roomCode() {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code
  do {
    code = Array.from({ length: 6 }, () => characters[Math.floor(Math.random() * characters.length)]).join('')
  } while (rooms.has(code))
  return code
}

function socketUser(socket) {
  return socket.data.user
}

export function attachSocketServer(httpServer, app) {
  const io = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        const allowedOrigins = new Set([
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
        ])
        callback(null, !origin || allowedOrigins.has(origin))
      },
      credentials: true,
    },
  })
  if (app) {
    app.locals.io = io
    app.locals.socketRooms = rooms
  }

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token
      if (!token || !process.env.JWT_SECRET) return next(new Error('Authentication required'))
      const payload = jwt.verify(token, process.env.JWT_SECRET)
      const user = await User.findById(payload.sub)
      if (!user) return next(new Error('Authentication required'))
      socket.data.user = { id: user._id.toString(), fullName: user.fullName, email: user.email }
      return next()
    } catch {
      return next(new Error('Authentication required'))
    }
  })

  function roomMembers(code) {
    const room = rooms.get(code)
    if (!room) return []
    return [...room.members.values()].map(({ id, fullName, socketId }) => ({ id, fullName, socketId }))
  }

  io.on('connection', (socket) => {
    socket.on('room:create', async (ack = () => {}) => {
      const code = roomCode()
      try {
        await Room.create({ code, language: 'javascript', source: '', members: [socket.data.user.id] })
        rooms.set(code, { code, language: 'javascript', source: '', members: new Map([[socket.id, { id: String(socket.data.user.id), fullName: socket.data.user.fullName, socketId: socket.id }]]), revision: 0 })
        socket.join(code)
        socket.data.roomCode = code
        console.info('[room:create]', { roomId: code, userId: String(socket.data.user.id) })
        ack({ ok: true, roomCode: code })
      } catch (error) {
        ack({ ok: false, message: error.message || 'Unable to create room.' })
      }
    })

    socket.on('room:join', async ({ roomCode: code } = {}, ack = () => {}) => {
      const normalizedCode = String(code || '').trim().toUpperCase()
      try {
        let room = rooms.get(normalizedCode)
        if (!room) {
          const persistedRoom = await Room.findOne({ code: normalizedCode })
          if (!persistedRoom) return ack({ ok: false, message: 'Room not found.' })
          room = {
            code: normalizedCode,
            language: persistedRoom.language || 'javascript',
            source: persistedRoom.source || '',
            members: new Map(),
            revision: 0,
          }
          rooms.set(normalizedCode, room)
        }

        if (socket.data.roomCode && socket.data.roomCode !== normalizedCode) leaveRoom(socket)
        socket.join(normalizedCode)
        const user = socketUser(socket)
        room.members.set(socket.id, { id: String(user.id), fullName: user.fullName, socketId: socket.id })
        socket.data.roomCode = normalizedCode
        await Room.updateOne({ code: normalizedCode }, { $addToSet: { members: user.id } })
        console.info('[room:join]', {
          roomId: normalizedCode,
          userId: String(user.id),
          socketMembers: [...room.members.values()].map((member) => String(member.id)),
        })

        ack({
          ok: true,
          roomCode: normalizedCode,
          source: room.source,
          language: room.language,
          revision: room.revision,
          users: roomMembers(normalizedCode),
        })
        socket.to(normalizedCode).emit('room:user-joined', { user, users: roomMembers(normalizedCode) })
      } catch (error) {
        ack({ ok: false, message: error.message || 'Unable to join room.' })
      }
    })

    socket.on('code:update', async ({ roomCode: code, source, updateId } = {}, ack = () => {}) => {
      const normalizedCode = String(code || '').toUpperCase()
      const room = rooms.get(normalizedCode)
      if (!room || !room.members.has(socket.id) || socket.data.roomCode !== normalizedCode) {
        return ack({ ok: false, message: 'Room membership required.' })
      }
      if (typeof source !== 'string' || source === room.source || socket.data.lastUpdateId === updateId) {
        return ack({ ok: true, duplicate: true })
      }
      socket.data.lastUpdateId = updateId
      room.source = source
      room.revision += 1
      await Room.updateOne({ code: normalizedCode }, { $set: { source } })
      socket.to(normalizedCode).emit('code:update', { source, revision: room.revision, updateId })
      ack({ ok: true, revision: room.revision })
    })

    socket.on('language:update', ({ roomCode: code, language } = {}, ack = () => {}) => {
      const normalizedCode = String(code || '').toUpperCase()
      const room = rooms.get(normalizedCode)
      if (!room || !room.members.has(socket.id) || socket.data.roomCode !== normalizedCode) {
        return ack({ ok: false, message: 'Room membership required.' })
      }
      if (!['javascript', 'python', 'java', 'c', 'cpp'].includes(language)) {
        return ack({ ok: false, message: 'Unsupported language.' })
      }
      if (room.language === language) return ack({ ok: true, duplicate: true })
      room.language = language
      socket.to(normalizedCode).emit('language:update', { language })
      ack({ ok: true })
    })

    socket.on('execution:update', ({ roomCode: code, execution } = {}, ack = () => {}) => {
      const normalizedCode = String(code || '').toUpperCase()
      const room = rooms.get(normalizedCode)
      if (!room || !room.members.has(socket.id) || socket.data.roomCode !== normalizedCode) {
        return ack({ ok: false, message: 'Room membership required.' })
      }
      if (!execution || typeof execution !== 'object') {
        return ack({ ok: false, message: 'Invalid execution result.' })
      }
      socket.to(normalizedCode).emit('execution:update', { execution })
      ack({ ok: true })
    })

    socket.on('room:leave', () => {
      if (socket.data.roomCode) socket.leave(socket.data.roomCode)
      leaveRoom(socket)
    })

    socket.on('disconnect', () => {
      leaveRoom(socket)
    })

    function leaveRoom(socket) {
      const code = socket.data.roomCode
      const room = rooms.get(code)
      if (!room) return
      if (code) socket.leave(code)
      room.members.delete(socket.id)
      io.to(code).emit('room:user-left', { socketId: socket.id, users: roomMembers(code) })
      if (room.members.size === 0) rooms.delete(code)
      socket.data.roomCode = undefined
    }
  })

  return io
}
