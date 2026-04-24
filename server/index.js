const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

const io = new Server(server, {
  cors: { origin: CLIENT_URL, methods: ['GET', 'POST'] },
});

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/users', require('./routes/users'));
app.use('/api/stories', require('./routes/stories'));
app.use('/api/messages', require('./routes/messages'));

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', platform: 'Entertainter', version: '1.0.0', timestamp: new Date() })
);

// Online user tracking
const onlineUsers = new Map();

io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId) {
    onlineUsers.set(userId, socket.id);
    io.emit('users:online', Array.from(onlineUsers.keys()));
  }

  socket.on('join:room', (roomId) => socket.join(roomId));

  socket.on('message:send', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('message:receive', data);
    }
    const senderSocketId = onlineUsers.get(data.senderId);
    if (senderSocketId && senderSocketId !== socket.id) {
      io.to(senderSocketId).emit('message:receive', data);
    }
  });

  socket.on('typing:start', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId);
    if (receiverSocketId) io.to(receiverSocketId).emit('typing:start', data);
  });

  socket.on('typing:stop', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId);
    if (receiverSocketId) io.to(receiverSocketId).emit('typing:stop', data);
  });

  socket.on('post:like', (data) => {
    const ownerSocketId = onlineUsers.get(data.ownerId);
    if (ownerSocketId) io.to(ownerSocketId).emit('notification:new', data);
  });

  socket.on('disconnect', () => {
    if (userId) {
      onlineUsers.delete(userId);
      io.emit('users:online', Array.from(onlineUsers.keys()));
    }
  });
});

app.set('io', io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`\n🎉 Entertainter API v1.0.0`);
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`🌐 Accepting requests from ${CLIENT_URL}\n`);
});
