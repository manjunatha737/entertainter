const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { users } = require('../data/store');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'entertainter_secret_mvp_v1';

const publicUser = (u) => ({
  id: u.id,
  username: u.username,
  name: u.name,
  email: u.email,
  bio: u.bio,
  avatar: u.avatar,
  coverImage: u.coverImage,
  followers: u.followers,
  following: u.following,
  postsCount: u.postsCount,
  verified: u.verified,
  location: u.location,
  website: u.website,
  joinedAt: u.joinedAt,
});

router.post('/register', async (req, res) => {
  try {
    const { username, name, email, password } = req.body;
    if (!username || !name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    if (users.find((u) => u.email === email)) {
      return res.status(400).json({ error: 'Email already in use' });
    }
    if (users.find((u) => u.username === username)) {
      return res.status(400).json({ error: 'Username already taken' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const colors = ['7C3AED', 'EC4899', 'F97316', '10B981', '3B82F6', 'EF4444', '8B5CF6'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const newUser = {
      id: uuidv4(),
      username,
      name,
      email,
      password: hashedPassword,
      bio: '',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${randomColor}&color=fff&size=128`,
      coverImage: `https://picsum.photos/800/300?random=${Math.floor(Math.random() * 1000)}`,
      followers: [],
      following: [],
      postsCount: 0,
      verified: false,
      location: '',
      website: '',
      joinedAt: new Date().toISOString(),
    };
    users.push(newUser);
    const token = jwt.sign({ id: newUser.id, username: newUser.username }, JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ token, user: publicUser(newUser) });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.find((u) => u.email === email);
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, user: publicUser(user) });
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/me', require('../middleware/auth'), (req, res) => {
  const user = users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(publicUser(user));
});

module.exports = router;
