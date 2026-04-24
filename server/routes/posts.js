const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { posts, users, notifications } = require('../data/store');
const auth = require('../middleware/auth');

const router = express.Router();

const enrichPost = (post) => {
  const user = users.find((u) => u.id === post.userId);
  return {
    ...post,
    author: user
      ? { id: user.id, username: user.username, name: user.name, avatar: user.avatar, verified: user.verified }
      : null,
    comments: post.comments.map((c) => {
      const cu = users.find((u) => u.id === c.userId);
      return { ...c, author: cu ? { id: cu.id, username: cu.username, name: cu.name, avatar: cu.avatar } : null };
    }),
    likesCount: post.likes.length,
    commentsCount: post.comments.length,
  };
};

// Get feed posts (following + own)
router.get('/feed', auth, (req, res) => {
  const me = users.find((u) => u.id === req.user.id);
  if (!me) return res.status(404).json({ error: 'User not found' });
  const feedUserIds = [...me.following, me.id];
  const feedPosts = posts
    .filter((p) => feedUserIds.includes(p.userId))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(enrichPost);
  res.json(feedPosts);
});

// Get all posts (discover)
router.get('/explore', auth, (req, res) => {
  const { tag, q } = req.query;
  let result = [...posts];
  if (tag) result = result.filter((p) => p.tags && p.tags.includes(tag));
  if (q) {
    const query = q.toLowerCase();
    result = result.filter(
      (p) =>
        p.content.toLowerCase().includes(query) ||
        (p.tags && p.tags.some((t) => t.toLowerCase().includes(query)))
    );
  }
  result = result
    .sort((a, b) => b.likes.length - a.likes.length || new Date(b.createdAt) - new Date(a.createdAt))
    .map(enrichPost);
  res.json(result);
});

// Get user posts
router.get('/user/:userId', auth, (req, res) => {
  const userPosts = posts
    .filter((p) => p.userId === req.params.userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(enrichPost);
  res.json(userPosts);
});

// Create post
router.post('/', auth, (req, res) => {
  const { content, media, type = 'image', tags = [], location, bgColor } = req.body;
  if (!content && !media) return res.status(400).json({ error: 'Content or media required' });
  const newPost = {
    id: uuidv4(),
    userId: req.user.id,
    type,
    content: content || '',
    media: media || null,
    likes: [],
    comments: [],
    tags: Array.isArray(tags) ? tags : [],
    location: location || null,
    bgColor: bgColor || null,
    createdAt: new Date().toISOString(),
  };
  posts.unshift(newPost);
  const user = users.find((u) => u.id === req.user.id);
  if (user) user.postsCount = (user.postsCount || 0) + 1;
  res.status(201).json(enrichPost(newPost));
});

// Like / unlike post
router.post('/:postId/like', auth, (req, res) => {
  const post = posts.find((p) => p.id === req.params.postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  const idx = post.likes.indexOf(req.user.id);
  let liked;
  if (idx === -1) {
    post.likes.push(req.user.id);
    liked = true;
    if (post.userId !== req.user.id) {
      notifications.push({
        id: uuidv4(),
        userId: post.userId,
        type: 'like',
        fromUserId: req.user.id,
        postId: post.id,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  } else {
    post.likes.splice(idx, 1);
    liked = false;
  }
  res.json({ liked, likesCount: post.likes.length });
});

// Comment on post
router.post('/:postId/comment', auth, (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Comment text required' });
  const post = posts.find((p) => p.id === req.params.postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  const comment = {
    id: uuidv4(),
    userId: req.user.id,
    text,
    createdAt: new Date().toISOString(),
  };
  post.comments.push(comment);
  if (post.userId !== req.user.id) {
    notifications.push({
      id: uuidv4(),
      userId: post.userId,
      type: 'comment',
      fromUserId: req.user.id,
      postId: post.id,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }
  const cu = users.find((u) => u.id === req.user.id);
  res.status(201).json({
    ...comment,
    author: cu ? { id: cu.id, username: cu.username, name: cu.name, avatar: cu.avatar } : null,
  });
});

// Delete post
router.delete('/:postId', auth, (req, res) => {
  const idx = posts.findIndex((p) => p.id === req.params.postId);
  if (idx === -1) return res.status(404).json({ error: 'Post not found' });
  if (posts[idx].userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  posts.splice(idx, 1);
  const user = users.find((u) => u.id === req.user.id);
  if (user && user.postsCount > 0) user.postsCount--;
  res.json({ success: true });
});

// Get trending tags
router.get('/tags/trending', auth, (req, res) => {
  const tagCount = {};
  posts.forEach((p) => {
    (p.tags || []).forEach((t) => {
      tagCount[t] = (tagCount[t] || 0) + 1;
    });
  });
  const trending = Object.entries(tagCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([tag, count]) => ({ tag, count }));
  res.json(trending);
});

module.exports = router;
