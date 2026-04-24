import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp, API } from '../context/AppContext';

const VerifiedIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-violet-500">
    <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.307 4.491 4.491 0 01-1.307-3.497A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
  </svg>
);

const EditIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
  </svg>
);

const TEXT_BG_CLASSES = [
  'text-post-bg-1', 'text-post-bg-2', 'text-post-bg-3',
  'text-post-bg-4', 'text-post-bg-5', 'text-post-bg-6',
];

function EditProfileModal({ user, onClose, onSave }) {
  const [form, setForm] = useState({ name: user.name, bio: user.bio || '', location: user.location || '', website: user.website || '' });
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await API.put('/users/me/profile', form);
      onSave(res.data);
      onClose();
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-3xl shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100 dark:border-gray-800">
          <button onClick={onClose} className="text-gray-500">Cancel</button>
          <h2 className="font-bold text-gray-900 dark:text-white">Edit Profile</h2>
          <button onClick={handleSave} disabled={loading} className="text-violet-600 font-semibold disabled:opacity-50">
            {loading ? '...' : 'Save'}
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="input-field" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Bio</label>
            <textarea value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} className="input-field resize-none" rows={3} placeholder="Tell the world about yourself..." />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Location</label>
            <input type="text" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} className="input-field" placeholder="City, Country" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Website</label>
            <input type="text" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} className="input-field" placeholder="yourwebsite.com" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, updateUser, isOnline } = useApp();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [showEdit, setShowEdit] = useState(false);

  const isMe = currentUser.username === username;

  const loadProfile = useCallback(async () => {
    try {
      const [profileRes, postsRes] = await Promise.all([
        API.get(`/users/${username}`),
        API.get(`/posts/user/${username}`).catch(() => ({ data: [] })),
      ]);
      setProfile(profileRes.data);
      setPosts(postsRes.data);
      setFollowing(profileRes.data.followers?.includes(currentUser.id));
      setFollowersCount(profileRes.data.followers?.length || 0);
    } catch { /* ignore */ } finally { setLoading(false); }
  }, [username, currentUser.id]);

  useEffect(() => { loadProfile(); }, [loadProfile]);

  const handleFollow = async () => {
    const wasFollowing = following;
    setFollowing(!wasFollowing);
    setFollowersCount((c) => c + (wasFollowing ? -1 : 1));
    try { await API.post(`/users/${profile.id}/follow`); } catch {
      setFollowing(wasFollowing);
      setFollowersCount((c) => c + (wasFollowing ? 1 : -1));
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-32 bg-gray-200 dark:bg-gray-800" />
        <div className="px-4 -mt-12 pb-4">
          <div className="w-20 h-20 rounded-full bg-gray-300 dark:bg-gray-700 border-4 border-white dark:border-gray-900" />
          <div className="mt-3 space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/3" />
            <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20">
        <div className="text-4xl mb-4">😕</div>
        <p className="text-gray-500">User not found</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in pb-4">
      {/* Cover Image */}
      <div className="h-36 bg-gradient-to-br from-violet-500 to-purple-600 relative overflow-hidden">
        {profile.coverImage && (
          <img src={profile.coverImage} alt="Cover" className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
      </div>

      {/* Profile info */}
      <div className="px-4">
        <div className="flex items-end justify-between -mt-10 mb-3">
          <div className="relative">
            <img
              src={profile.avatar}
              alt={profile.name}
              className="w-20 h-20 rounded-2xl object-cover border-4 border-white dark:border-gray-950 shadow-lg"
            />
            {isOnline(profile.id) && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-950" />
            )}
          </div>

          <div className="flex gap-2">
            {isMe ? (
              <button
                onClick={() => setShowEdit(true)}
                className="flex items-center gap-1.5 px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <EditIcon /> Edit
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate(`/messages/${profile.id}`)}
                  className="px-4 py-2 border-2 border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Message
                </button>
                <button
                  onClick={handleFollow}
                  className={`px-5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    following
                      ? 'border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
                      : 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25'
                  }`}
                >
                  {following ? 'Following' : 'Follow'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Name & info */}
        <div className="mb-3">
          <div className="flex items-center gap-1.5 mb-0.5">
            <h1 className="text-xl font-black text-gray-900 dark:text-white">{profile.name}</h1>
            {profile.verified && <VerifiedIcon />}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">@{profile.username}</p>
          {profile.bio && <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">{profile.bio}</p>}
          <div className="flex flex-wrap gap-3 mt-2">
            {profile.location && (
              <span className="text-xs text-gray-400 flex items-center gap-1">📍 {profile.location}</span>
            )}
            {profile.website && (
              <a href={`https://${profile.website.replace(/^https?:\/\//, '')}`} target="_blank" rel="noopener noreferrer"
                className="text-xs text-violet-600 dark:text-violet-400 flex items-center gap-1">🔗 {profile.website}</a>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 py-3 border-t border-b border-gray-100 dark:border-gray-800 mb-4">
          {[
            { label: 'Posts', value: posts.length },
            { label: 'Followers', value: followersCount },
            { label: 'Following', value: profile.following?.length || 0 },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-xl font-black text-gray-900 dark:text-white">{stat.value}</div>
              <div className="text-xs text-gray-400 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Posts grid */}
        {posts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">📸</div>
            <p className="text-gray-500 dark:text-gray-400 text-sm">No posts yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1 rounded-2xl overflow-hidden">
            {posts.map((post, i) => (
              <div key={post.id} className="aspect-square">
                {post.type === 'text' ? (
                  <div className={`w-full h-full ${TEXT_BG_CLASSES[i % TEXT_BG_CLASSES.length]} flex items-center justify-center p-2`}>
                    <p className="text-white text-xs font-bold text-center line-clamp-4">{post.content}</p>
                  </div>
                ) : (
                  <img
                    src={post.media}
                    alt="Post"
                    className="w-full h-full object-cover hover:opacity-90 transition-opacity"
                    loading="lazy"
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showEdit && (
        <EditProfileModal
          user={profile}
          onClose={() => setShowEdit(false)}
          onSave={(updated) => {
            setProfile((p) => ({ ...p, ...updated }));
            updateUser(updated);
          }}
        />
      )}
    </div>
  );
}
