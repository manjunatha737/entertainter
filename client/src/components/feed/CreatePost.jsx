import React, { useState, useRef } from 'react';
import { useApp, API } from '../../context/AppContext';

const TEXT_GRADIENTS = [
  { label: 'Purple', class: 'text-post-bg-1', value: 'purple' },
  { label: 'Pink', class: 'text-post-bg-2', value: 'pink' },
  { label: 'Blue', class: 'text-post-bg-3', value: 'blue' },
  { label: 'Green', class: 'text-post-bg-4', value: 'green' },
  { label: 'Sunset', class: 'text-post-bg-5', value: 'sunset' },
  { label: 'Pastel', class: 'text-post-bg-6', value: 'pastel' },
];

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const ImageIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
  </svg>
);

const TextIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
  </svg>
);

export default function CreatePost({ onClose, onCreated }) {
  const { user } = useApp();
  const [tab, setTab] = useState('photo'); // photo | text
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [tags, setTags] = useState('');
  const [location, setLocation] = useState('');
  const [selectedBg, setSelectedBg] = useState(0);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: compose, 2: details
  const contentRef = useRef();

  const handleSubmit = async () => {
    if (!content.trim() && !imageUrl.trim()) return;
    setLoading(true);
    try {
      const tagList = tags.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean);
      const payload = {
        content: content.trim(),
        type: tab === 'text' ? 'text' : 'image',
        media: tab === 'photo' ? imageUrl.trim() : null,
        tags: tagList,
        location: location.trim(),
        bgColor: tab === 'text' ? TEXT_GRADIENTS[selectedBg].value : null,
      };
      const res = await API.post('/posts', payload);
      onCreated?.(res.data);
      onClose();
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-t-3xl sm:rounded-3xl shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100 dark:border-gray-800">
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 dark:hover:text-white">
            <CloseIcon />
          </button>
          <h2 className="font-bold text-gray-900 dark:text-white">Create Post</h2>
          <button
            onClick={handleSubmit}
            disabled={loading || (!content.trim() && !imageUrl.trim())}
            className="btn-primary py-2 px-5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '...' : 'Share'}
          </button>
        </div>

        {/* Tab selector */}
        <div className="flex gap-2 px-5 pt-4">
          <button
            onClick={() => setTab('photo')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              tab === 'photo'
                ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <ImageIcon /> Photo / Video
          </button>
          <button
            onClick={() => setTab('text')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              tab === 'text'
                ? 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300'
                : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <TextIcon /> Text Post
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-96 overflow-y-auto">
          {/* User info */}
          <div className="flex items-center gap-3">
            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
            <div>
              <p className="font-semibold text-sm text-gray-900 dark:text-white">{user.name}</p>
              <p className="text-xs text-gray-500">@{user.username}</p>
            </div>
          </div>

          {/* Caption */}
          <textarea
            ref={contentRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={tab === 'text' ? 'What\'s on your mind? ✨' : 'Write a caption...'}
            className="w-full input-field resize-none min-h-20 text-sm"
            rows={tab === 'text' ? 5 : 3}
            autoFocus
          />

          {/* Text bg picker */}
          {tab === 'text' && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">Background</p>
              <div className="flex gap-2">
                {TEXT_GRADIENTS.map((g, i) => (
                  <button
                    key={g.value}
                    onClick={() => setSelectedBg(i)}
                    className={`w-8 h-8 rounded-xl ${g.class} ${selectedBg === i ? 'ring-2 ring-offset-2 ring-violet-600' : ''}`}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Image URL */}
          {tab === 'photo' && (
            <div>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Image URL (paste a link to your photo)"
                className="w-full input-field text-sm"
              />
              {imageUrl && (
                <div className="mt-2 rounded-2xl overflow-hidden">
                  <img src={imageUrl} alt="Preview" className="w-full object-cover max-h-48" />
                </div>
              )}
              <p className="text-xs text-gray-400 mt-1">
                Tip: Use picsum.photos/600/400?random=123 for a test image
              </p>
            </div>
          )}

          {/* Tags & Location */}
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Tags: art, travel, food"
              className="input-field text-sm"
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="📍 Location"
              className="input-field text-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
