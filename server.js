const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    cors: { origin: '*' },
    path: '/api/socketio',
  });

  // Attach io globally so API routes can emit events
  global.io = io;

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    socket.on('join-room', (roomId) => {
      // Leave all other rooms except the default socket room
      const rooms = [...socket.rooms].filter((r) => r !== socket.id);
      rooms.forEach((r) => socket.leave(r));
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room: ${roomId}`);
    });

    // Join multiple chat rooms (general + your team) for unread counts + live updates
    socket.on('sync-chat-rooms', (roomIds) => {
      if (!Array.isArray(roomIds)) return;
      const toLeave = [...socket.rooms].filter((r) => r !== socket.id);
      toLeave.forEach((r) => socket.leave(r));
      roomIds.forEach((id) => {
        if (typeof id === 'string' && id.length) socket.join(id);
      });
    });

    socket.on('send-message', (message) => {
      // Broadcast to everyone in the room including sender
      io.to(message.roomId).emit('receive-message', message);
    });

    // Typing indicators — broadcast to everyone in the room except the sender
    socket.on('typing-start', ({ roomId, userId, userName }) => {
      if (!roomId || !userId) return;
      socket.to(roomId).emit('user-typing', { userId, userName, roomId });
    });

    socket.on('typing-stop', ({ roomId, userId }) => {
      if (!roomId || !userId) return;
      socket.to(roomId).emit('user-stopped-typing', { userId, roomId });
    });

    socket.on('team-update', (data) => {
      io.emit('team-update', data);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });

  const PORT = process.env.PORT || 3000;
  httpServer.listen(PORT, () => {
    console.log(`> Ready on http://localhost:${PORT}`);
  });
});
