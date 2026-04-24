const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { stories, users } = require('../data/store');
const auth = require('../middleware/auth');

const router = express.Router();

const enrichStory = (story) => {
  const user = users.find((u) => u.id === story.userId);
  return {
    ...story,
    author: user
      ? { id: user.id, username: user.username, name: user.name, avatar: user.avatar, verified: user.verified }
      : null,
    viewersCount: story.viewers.length,
  };
};

// Get stories (from following + own)
router.get('/', auth, (req, res) => {
  const me = users.find((u) => u.id === req.user.id);
  if (!me) return res.status(404).json({ error: 'Not found' });
  const now = new Date();
  const relevantIds = [...me.following, me.id];
  const activeStories = stories
    .filter((s) => relevantIds.includes(s.userId) && new Date(s.expiresAt) > now)
    .sort((a, b) => {
      // Unseen stories first
      const aUnseen = !a.viewers.includes(req.user.id) ? 0 : 1;
      const bUnseen = !b.viewers.includes(req.user.id) ? 0 : 1;
      return aUnseen - bUnseen || new Date(b.createdAt) - new Date(a.createdAt);
    })
    .map(enrichStory);
  res.json(activeStories);
});

// Create story
router.post('/', auth, (req, res) => {
  const { items } = req.body;
  if (!items || !items.length) return res.status(400).json({ error: 'Story items required' });
  const newStory = {
    id: uuidv4(),
    userId: req.user.id,
    items: items.map((item) => ({ id: uuidv4(), ...item, duration: item.duration || 5000 })),
    viewers: [],
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  };
  stories.push(newStory);
  res.status(201).json(enrichStory(newStory));
});

// Mark story as viewed
router.post('/:storyId/view', auth, (req, res) => {
  const story = stories.find((s) => s.id === req.params.storyId);
  if (!story) return res.status(404).json({ error: 'Story not found' });
  if (!story.viewers.includes(req.user.id)) {
    story.viewers.push(req.user.id);
  }
  res.json({ success: true });
});

// Delete story
router.delete('/:storyId', auth, (req, res) => {
  const idx = stories.findIndex((s) => s.id === req.params.storyId);
  if (idx === -1) return res.status(404).json({ error: 'Story not found' });
  if (stories[idx].userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  stories.splice(idx, 1);
  res.json({ success: true });
});

module.exports = router;
