import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API } from '../context/AppContext';
import PostCard from '../components/feed/PostCard';

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </svg>
);

const VerifiedIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-violet-500">
    <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.307 4.491 4.491 0 01-1.307-3.497A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
  </svg>
);

const CATEGORY_TABS = [
  { label: 'All', value: '' },
  { label: '📸 Photo', value: 'photography' },
  { label: '🎨 Art', value: 'art' },
  { label: '🎬 Film', value: 'film' },
  { label: '🌿 Wellness', value: 'wellness' },
  { label: '💻 Tech', value: 'tech' },
  { label: '✈️ Travel', value: 'travel' },
];

function UserCard({ user, onFollow }) {
  const [following, setFollowing] = useState(false);
  const handleFollow = async () => {
    setFollowing(!following);
    try { await API.post(`/users/${user.id}/follow`); } catch { setFollowing(following); }
  };
  return (
    <div className="flex items-center gap-3 py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <Link to={`/profile/${user.username}`} className="flex items-center gap-3 flex-1 min-w-0">
        <img src={user.avatar} alt={user.name} className="w-11 h-11 rounded-full object-cover" />
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">{user.name}</span>
            {user.verified && <VerifiedIcon />}
          </div>
          <p className="text-xs text-gray-400">@{user.username} · {user.followers?.length || 0} followers</p>
        </div>
      </Link>
      <button
        onClick={handleFollow}
        className={`flex-shrink-0 text-xs font-semibold px-4 py-1.5 rounded-full transition-colors ${
          following
            ? 'border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400'
            : 'bg-violet-600 text-white hover:bg-violet-700'
        }`}
      >
        {following ? 'Following' : 'Follow'}
      </button>
    </div>
  );
}

export default function DiscoverPage() {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('');
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('explore'); // explore | search

  useEffect(() => {
    Promise.all([
      API.get('/posts/explore'),
      API.get('/posts/tags/trending'),
      API.get('/users/me/suggestions'),
    ]).then(([postsRes, tagsRes, suggestRes]) => {
      setPosts(postsRes.data);
      setTrendingTags(tagsRes.data);
      setSuggestions(suggestRes.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!query) return;
    const timer = setTimeout(async () => {
      const [postsRes, usersRes] = await Promise.all([
        API.get(`/posts/explore?q=${encodeURIComponent(query)}`),
        API.get(`/users?q=${encodeURIComponent(query)}`),
      ]);
      setPosts(postsRes.data);
      setUsers(usersRes.data);
      setView('search');
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  const handleTagClick = async (tag) => {
    setActiveTab(tag);
    setQuery('');
    setView('explore');
    const res = await API.get(`/posts/explore${tag ? `?tag=${tag}` : ''}`);
    setPosts(res.data);
  };

  return (
    <div className="animate-fade-in">
      {/* Search bar */}
      <div className="sticky top-14 z-30 bg-gray-50 dark:bg-gray-950 px-4 py-3">
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <SearchIcon />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); if (!e.target.value) setView('explore'); }}
            placeholder="Search posts, people, tags..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {view === 'explore' && (
        <>
          {/* Category tabs */}
          <div className="flex gap-2 px-4 pb-3 overflow-x-auto scrollbar-hide">
            {CATEGORY_TABS.map((cat) => (
              <button
                key={cat.value}
                onClick={() => handleTagClick(cat.value)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeTab === cat.value
                    ? 'bg-violet-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Trending tags */}
          {!activeTab && (
            <div className="px-4 mb-4">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">🔥 Trending</h3>
              <div className="flex flex-wrap gap-2">
                {trendingTags.map(({ tag, count }) => (
                  <button
                    key={tag}
                    onClick={() => handleTagClick(tag)}
                    className="px-3 py-1.5 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 rounded-full text-sm font-medium hover:bg-violet-100 dark:hover:bg-violet-900/40 transition-colors"
                  >
                    #{tag}
                    <span className="ml-1 text-xs text-violet-400">{count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Suggested people */}
          {!activeTab && suggestions.length > 0 && (
            <div className="px-4 mb-4">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-1">👋 People to follow</h3>
              <div className="card px-4">
                {suggestions.map((u) => <UserCard key={u.id} user={u} />)}
              </div>
            </div>
          )}

          {/* Posts grid / list */}
          <div className="px-4">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
              {activeTab ? `#${activeTab}` : '✨ Explore'}
            </h3>
            {loading ? (
              <div className="grid grid-cols-3 gap-1">
                {[1,2,3,4,5,6].map((i) => (
                  <div key={i} className="aspect-square bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1 rounded-2xl overflow-hidden">
                {posts.map((post) => (
                  <Link key={post.id} to={`/profile/${post.author?.username}`}>
                    {post.type === 'text' ? (
                      <div className="aspect-square text-post-bg-1 flex items-center justify-center p-2 rounded-lg">
                        <p className="text-white text-xs font-bold text-center line-clamp-4">{post.content}</p>
                      </div>
                    ) : (
                      <img
                        src={post.media}
                        alt="Post"
                        className="aspect-square object-cover w-full rounded-lg hover:opacity-90 transition-opacity"
                        loading="lazy"
                      />
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {view === 'search' && (
        <div className="px-4 space-y-4">
          {users.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">People</h3>
              <div className="card px-4">
                {users.map((u) => <UserCard key={u.id} user={u} />)}
              </div>
            </div>
          )}
          {posts.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">Posts</h3>
              {posts.map((post) => <PostCard key={post.id} post={post} />)}
            </div>
          )}
          {users.length === 0 && posts.length === 0 && (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">🔍</div>
              <p className="text-gray-500 dark:text-gray-400">No results for "{query}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
