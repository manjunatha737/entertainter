const express = require('express');
const { users, notifications } = require('../data/store');
const auth = require('../middleware/auth');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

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

// Get user by username
router.get('/:username', auth, (req, res) => {
  const user = users.find((u) => u.username === req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(publicUser(user));
});

// Search users
router.get('/', auth, (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);
  const query = q.toLowerCase();
  const results = users
    .filter(
      (u) =>
        u.username.toLowerCase().includes(query) ||
        u.name.toLowerCase().includes(query)
    )
    .slice(0, 20)
    .map(publicUser);
  res.json(results);
});

// Follow / unfollow
router.post('/:userId/follow', auth, (req, res) => {
  if (req.params.userId === req.user.id) {
    return res.status(400).json({ error: 'Cannot follow yourself' });
  }
  const target = users.find((u) => u.id === req.params.userId);
  const me = users.find((u) => u.id === req.user.id);
  if (!target || !me) return res.status(404).json({ error: 'User not found' });

  const isFollowing = me.following.includes(req.params.userId);
  if (isFollowing) {
    me.following = me.following.filter((id) => id !== req.params.userId);
    target.followers = target.followers.filter((id) => id !== req.user.id);
  } else {
    me.following.push(req.params.userId);
    target.followers.push(req.user.id);
    notifications.push({
      id: uuidv4(),
      userId: target.id,
      type: 'follow',
      fromUserId: req.user.id,
      postId: null,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }
  res.json({ following: !isFollowing, followersCount: target.followers.length });
});

// Update profile
router.put('/me/profile', auth, (req, res) => {
  const user = users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { name, bio, location, website, avatar } = req.body;
  if (name !== undefined) user.name = name;
  if (bio !== undefined) user.bio = bio;
  if (location !== undefined) user.location = location;
  if (website !== undefined) user.website = website;
  if (avatar !== undefined) user.avatar = avatar;
  res.json(publicUser(user));
});

// Get notifications
router.get('/me/notifications', auth, (req, res) => {
  const myNotifs = notifications
    .filter((n) => n.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 50)
    .map((n) => {
      const fromUser = users.find((u) => u.id === n.fromUserId);
      return {
        ...n,
        fromUser: fromUser
          ? { id: fromUser.id, username: fromUser.username, name: fromUser.name, avatar: fromUser.avatar }
          : null,
      };
    });
  res.json(myNotifs);
});

// Mark notifications read
router.post('/me/notifications/read', auth, (req, res) => {
  notifications.forEach((n) => {
    if (n.userId === req.user.id) n.read = true;
  });
  res.json({ success: true });
});

// Get suggested users (not already following)
router.get('/me/suggestions', auth, (req, res) => {
  const me = users.find((u) => u.id === req.user.id);
  if (!me) return res.status(404).json({ error: 'Not found' });
  const suggestions = users
    .filter((u) => u.id !== req.user.id && !me.following.includes(u.id))
    .sort((a, b) => b.followers.length - a.followers.length)
    .slice(0, 5)
    .map(publicUser);
  res.json(suggestions);
});

module.exports = router;
