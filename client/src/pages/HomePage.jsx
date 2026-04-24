import React, { useEffect, useState, useCallback } from 'react';
import { API } from '../context/AppContext';
import StoryBar from '../components/stories/StoryBar';
import PostCard from '../components/feed/PostCard';

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadFeed = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const res = await API.get('/posts/feed');
      setPosts(res.data);
    } catch { /* ignore */ } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadFeed(); }, [loadFeed]);

  if (loading) {
    return (
      <div className="space-y-4 p-4">
        {/* Story skeleton */}
        <div className="flex gap-4 overflow-hidden pb-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2 flex-shrink-0">
              <div className="w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse" />
              <div className="w-10 h-2 rounded bg-gray-200 dark:bg-gray-800 animate-pulse" />
            </div>
          ))}
        </div>
        {/* Post skeletons */}
        {[1, 2, 3].map((i) => (
          <div key={i} className="card p-4 space-y-3">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse" />
              <div className="space-y-2 flex-1">
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded animate-pulse w-1/3" />
                <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded animate-pulse w-1/4" />
              </div>
            </div>
            <div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <StoryBar />
      <div className="border-t border-gray-100 dark:border-gray-800" />

      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <div className="text-5xl mb-4">🎭</div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Your feed is empty</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Follow some people to see their posts, or create your first post!
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onUpdate={(updated) => setPosts((prev) => prev.map((p) => p.id === updated.id ? updated : p))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
