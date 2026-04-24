import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp, API } from '../../context/AppContext';

const HeartIcon = ({ filled }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filled ? 0 : 2} className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
  </svg>
);

const CommentIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
  </svg>
);

const ShareIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
  </svg>
);

const MoreIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM12.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM18.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
  </svg>
);

const VerifiedIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-violet-500">
    <path fillRule="evenodd" d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498 1.307 4.491 4.491 0 011.307 3.497A4.49 4.49 0 0121.75 12a4.49 4.49 0 01-1.549 3.397 4.491 4.491 0 01-1.307 3.497 4.491 4.491 0 01-3.497 1.307A4.49 4.49 0 0112 21.75a4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-3.498-1.307 4.491 4.491 0 01-1.307-3.497A4.49 4.49 0 012.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 011.307-3.497 4.49 4.49 0 013.497-1.307zm7.007 6.387a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
  </svg>
);

const TEXT_BG_CLASSES = [
  'text-post-bg-1', 'text-post-bg-2', 'text-post-bg-3',
  'text-post-bg-4', 'text-post-bg-5', 'text-post-bg-6',
];

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(dateStr).toLocaleDateString();
}

export default function PostCard({ post, onUpdate }) {
  const { user } = useApp();
  const [liked, setLiked] = useState(post.likes.includes(user.id));
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState(post.comments || []);
  const [likeAnim, setLikeAnim] = useState(false);

  const bgClass = TEXT_BG_CLASSES[parseInt(post.id.replace(/\D/g, '') || '0', 10) % TEXT_BG_CLASSES.length];

  const handleLike = async () => {
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikesCount((c) => c + (wasLiked ? -1 : 1));
    if (!wasLiked) {
      setLikeAnim(true);
      setTimeout(() => setLikeAnim(false), 600);
    }
    try {
      await API.post(`/posts/${post.id}/like`);
    } catch {
      setLiked(wasLiked);
      setLikesCount((c) => c + (wasLiked ? 1 : -1));
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await API.post(`/posts/${post.id}/comment`, { text: commentText });
      setComments((prev) => [...prev, res.data]);
      setCommentText('');
    } catch { /* ignore */ }
  };

  return (
    <article className="card mb-4 overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between p-4 pb-3">
        <Link to={`/profile/${post.author?.username}`} className="flex items-center gap-3">
          <div className="story-ring">
            <img
              src={post.author?.avatar}
              alt={post.author?.name}
              className="w-9 h-9 rounded-full object-cover bg-gray-200"
            />
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-sm text-gray-900 dark:text-white">
                {post.author?.username}
              </span>
              {post.author?.verified && <VerifiedIcon />}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <span>{timeAgo(post.createdAt)}</span>
              {post.location && (
                <>
                  <span>·</span>
                  <span>📍 {post.location}</span>
                </>
              )}
            </div>
          </div>
        </Link>
        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1">
          <MoreIcon />
        </button>
      </div>

      {/* Content */}
      {post.type === 'text' ? (
        <div className={`mx-4 rounded-2xl ${bgClass} p-8 text-white text-center min-h-48 flex items-center justify-center`}>
          <p className="text-xl font-bold leading-relaxed">{post.content}</p>
        </div>
      ) : (
        <>
          {post.media && (
            <div className="relative">
              <img
                src={post.media}
                alt="Post media"
                className="w-full object-cover max-h-96"
                loading="lazy"
                onDoubleClick={handleLike}
              />
              {likeAnim && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="text-7xl animate-bounce-in">❤️</span>
                </div>
              )}
            </div>
          )}
          {post.content && (
            <p className="px-4 pt-3 text-gray-800 dark:text-gray-200 text-sm leading-relaxed">
              {post.content}
            </p>
          )}
        </>
      )}

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="px-4 pt-2 flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span key={tag} className="text-xs text-violet-600 dark:text-violet-400 font-medium">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="px-4 pt-3 pb-1 flex items-center gap-5">
        <button
          onClick={handleLike}
          className={`post-action-btn ${liked ? 'liked' : ''}`}
        >
          <HeartIcon filled={liked} />
          <span className="text-sm font-medium">{likesCount}</span>
        </button>
        <button
          onClick={() => setShowComments(!showComments)}
          className="post-action-btn"
        >
          <CommentIcon />
          <span className="text-sm font-medium">{comments.length}</span>
        </button>
        <button className="post-action-btn ml-auto">
          <ShareIcon />
        </button>
      </div>

      {/* Comments section */}
      {showComments && (
        <div className="px-4 pb-3 pt-1 border-t border-gray-100 dark:border-gray-800 mt-2">
          {comments.slice(-3).map((c) => (
            <div key={c.id} className="flex gap-2 mb-2">
              <img
                src={c.author?.avatar}
                alt={c.author?.name}
                className="w-7 h-7 rounded-full object-cover bg-gray-200 flex-shrink-0"
              />
              <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-3 py-2 text-sm flex-1">
                <span className="font-semibold text-gray-900 dark:text-white mr-1">{c.author?.username}</span>
                <span className="text-gray-700 dark:text-gray-300">{c.text}</span>
              </div>
            </div>
          ))}
          <form onSubmit={handleComment} className="flex gap-2 mt-2">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-7 h-7 rounded-full object-cover bg-gray-200 flex-shrink-0"
            />
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-1.5 text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"
            />
          </form>
        </div>
      )}
    </article>
  );
}
