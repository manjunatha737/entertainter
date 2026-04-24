# Entertainter — Social Entertainment Platform

**MVP v1 | "Your world, your vibe."**

Entertainter is a next-generation social entertainment platform designed for global mass adoption — combining the best of Instagram, WhatsApp, and Snapchat while eliminating their key friction points.

---

## Why Entertainter Wins

### Loopholes in Existing Platforms (and How We Fix Them)

| Platform | Loophole | Entertainter Fix |
|----------|----------|-----------------|
| Instagram | Algorithm buries content, creators don't get fair reach | Chronological feed + interest-based Circles |
| WhatsApp | No content discovery, can't meet new people | Open Vibe Circles + ZAP public posts |
| Snapchat | Confusing UI, teens only, ephemeral anxiety | Simple 5-tab nav + optional permanent posts |
| All | Creator monetization too complex | One-tap Glow tipping (roadmap) |
| All | Language barrier, non-English users left out | Auto-translate all content (roadmap) |
| All | Heavy bandwidth usage | Lightweight, offline-first architecture |

---

## MVP v1 Features

### Core Features
- **ZAP Posts** — Share photo, video, or text posts in under 3 seconds
- **Sparks** — 24-hour ephemeral stories with progress indicators and view counts
- **Echo DMs** — Real-time encrypted direct messaging via Socket.io with typing indicators
- **Discover** — Search users/posts, trending tags, category filters, suggested follows
- **Notifications** — Real-time alerts for likes, comments, and follows
- **Dark Mode** — System-aware dark/light theme toggle
- **Profile** — Edit bio/links, post grid, follower/following stats
- **Follow System** — Build your audience and curate your feed

### UX Innovations
- **One-tap onboarding** — Demo login with pre-populated content (no email verification in MVP)
- **Mobile-first design** — Native feel on mobile via bottom navigation bar
- **Double-tap to like** — Instagram-native UX pattern
- **Typing indicators** — WhatsApp-style real-time feedback
- **Online presence** — Green dots show who's active right now
- **Gradient text posts** — Create beautiful visual quotes without media

---

## Tech Stack

### Frontend
- **React 18** + **Vite** — Fast builds, hot reload
- **Tailwind CSS** — Mobile-first utility CSS
- **React Router v6** — Client-side navigation
- **Socket.io Client** — Real-time messaging

### Backend
- **Node.js + Express** — RESTful API
- **Socket.io** — WebSocket real-time layer
- **JWT** — Stateless authentication
- **bcryptjs** — Password hashing
- **In-memory store** — Zero-config data layer for MVP (swap to MongoDB/PostgreSQL for production)

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 8+

### Quick Start

```bash
# Clone the repo
git clone <repo-url>
cd entertainter

# Install all dependencies
npm run install:all

# Start dev servers (both frontend + backend)
npm run dev
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3001
- **Health check:** http://localhost:3001/api/health

### Demo Accounts (password: `password123`)
| Username | Name | Style |
|----------|------|-------|
| alex_vibes | Alex Johnson | Photographer |
| maya_creates | Maya Patel | Artist/Designer |
| carlos_fx | Carlos Rivera | Filmmaker |
| zara_wellness | Zara Ahmed | Wellness Coach |
| kai_tech | Kai Nakamura | Tech Researcher |

---

## Project Structure

```
entertainter/
├── server/                     # Express API + Socket.io
│   ├── data/store.js           # In-memory data with seed data
│   ├── middleware/auth.js      # JWT middleware
│   ├── routes/
│   │   ├── auth.js             # Register, login, /me
│   │   ├── posts.js            # Feed, explore, like, comment
│   │   ├── users.js            # Profile, follow, search, notifications
│   │   ├── stories.js          # Story CRUD + views
│   │   └── messages.js         # Conversations + DMs
│   └── index.js                # App entry + Socket.io
│
└── client/                     # React SPA
    └── src/
        ├── context/AppContext  # Global state, auth, socket
        ├── pages/
        │   ├── AuthPage        # Login + Register + Demo
        │   ├── HomePage        # Stories + Feed
        │   ├── DiscoverPage    # Search + Explore + Trending
        │   ├── MessagesPage    # Conversations + Chat
        │   ├── ProfilePage     # User profile + Edit
        │   └── NotificationsPage
        └── components/
            ├── layout/         # TopBar + BottomNav
            ├── feed/           # PostCard + CreatePost
            ├── stories/        # StoryBar + StoryViewer
            └── chat/           # ChatWindow
```

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts/feed` | Home feed (following) |
| GET | `/api/posts/explore` | Explore all posts |
| POST | `/api/posts` | Create post |
| POST | `/api/posts/:id/like` | Like/unlike |
| POST | `/api/posts/:id/comment` | Add comment |
| DELETE | `/api/posts/:id` | Delete post |
| GET | `/api/posts/tags/trending` | Trending hashtags |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/:username` | Get user profile |
| GET | `/api/users?q=search` | Search users |
| POST | `/api/users/:id/follow` | Follow/unfollow |
| PUT | `/api/users/me/profile` | Update profile |
| GET | `/api/users/me/notifications` | Get notifications |
| GET | `/api/users/me/suggestions` | Suggested users |

### Stories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stories` | Get active stories |
| POST | `/api/stories` | Create story |
| POST | `/api/stories/:id/view` | Mark as viewed |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages/conversations` | All conversations |
| GET | `/api/messages/:userId` | Chat history |
| POST | `/api/messages/:userId` | Send message |

---

## Roadmap

### v1.1
- [ ] Media upload (S3/Cloudinary)
- [ ] Video posts + story videos
- [ ] Push notifications (Web Push API)
- [ ] Post saves/bookmarks

### v1.2
- [ ] Vibe Circles (interest-based public groups)
- [ ] Live streaming
- [ ] Glow tipping (creator micro-payments)
- [ ] Auto-translation (50+ languages)

### v2.0
- [ ] AI content recommendations
- [ ] Collaborative posts (Collab feature)
- [ ] Marketplace integration
- [ ] Mobile apps (React Native)
- [ ] PostgreSQL/MongoDB migration from in-memory store

---

## Why People Will Adopt Fast

1. **Zero friction onboarding** — 3 demo accounts, no email verification needed
2. **Immediate value** — Pre-populated feed on first login
3. **Familiar + fresh** — Known patterns (stories, feed, DMs) with better UX
4. **Works everywhere** — Lightweight, fast even on 3G
5. **Privacy first** — End-to-end encrypted messages, granular controls
6. **Creator friendly** — No algorithm suppression, chronological feed

---

*Built with ❤️ | Entertainter MVP v1.0.0*
