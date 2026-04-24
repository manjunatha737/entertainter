const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { messages, users } = require('../data/store');
const auth = require('../middleware/auth');

const router = express.Router();

// Get conversations list
router.get('/conversations', auth, (req, res) => {
  const myId = req.user.id;
  const partnerIds = new Set();
  messages.forEach((m) => {
    if (m.senderId === myId) partnerIds.add(m.receiverId);
    if (m.receiverId === myId) partnerIds.add(m.senderId);
  });

  const conversations = Array.from(partnerIds).map((partnerId) => {
    const partner = users.find((u) => u.id === partnerId);
    const convoMessages = messages
      .filter(
        (m) =>
          (m.senderId === myId && m.receiverId === partnerId) ||
          (m.senderId === partnerId && m.receiverId === myId)
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const lastMsg = convoMessages[0];
    const unreadCount = convoMessages.filter((m) => m.receiverId === myId && !m.read).length;
    return {
      partner: partner
        ? { id: partner.id, username: partner.username, name: partner.name, avatar: partner.avatar, verified: partner.verified }
        : null,
      lastMessage: lastMsg || null,
      unreadCount,
    };
  });

  conversations.sort((a, b) => {
    const aTime = a.lastMessage ? new Date(a.lastMessage.createdAt) : 0;
    const bTime = b.lastMessage ? new Date(b.lastMessage.createdAt) : 0;
    return bTime - aTime;
  });

  res.json(conversations);
});

// Get messages with a specific user
router.get('/:userId', auth, (req, res) => {
  const myId = req.user.id;
  const partnerId = req.params.userId;
  const convo = messages
    .filter(
      (m) =>
        (m.senderId === myId && m.receiverId === partnerId) ||
        (m.senderId === partnerId && m.receiverId === myId)
    )
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  // Mark as read
  convo.forEach((m) => {
    if (m.receiverId === myId) m.read = true;
  });

  res.json(convo);
});

// Send message
router.post('/:userId', auth, (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Message content required' });
  const receiver = users.find((u) => u.id === req.params.userId);
  if (!receiver) return res.status(404).json({ error: 'User not found' });

  const newMessage = {
    id: uuidv4(),
    senderId: req.user.id,
    receiverId: req.params.userId,
    content,
    read: false,
    createdAt: new Date().toISOString(),
  };
  messages.push(newMessage);

  // Emit via socket if available
  const io = req.app.get('io');
  if (io) {
    io.emit(`message:${req.params.userId}`, newMessage);
  }

  res.status(201).json(newMessage);
});

module.exports = router;
