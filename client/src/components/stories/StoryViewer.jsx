import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const STORY_DURATION = 5000;

export default function StoryViewer({ stories, initialIdx, onClose, onMarkViewed }) {
  const [currentStoryIdx, setCurrentStoryIdx] = useState(initialIdx);
  const [currentItemIdx, setCurrentItemIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const elapsedRef = useRef(0);

  const currentStory = stories[currentStoryIdx];
  const currentItem = currentStory?.items?.[currentItemIdx];
  const duration = currentItem?.duration || STORY_DURATION;

  const goNext = () => {
    if (currentItemIdx < (currentStory?.items?.length || 1) - 1) {
      setCurrentItemIdx((i) => i + 1);
      setProgress(0);
    } else if (currentStoryIdx < stories.length - 1) {
      const nextIdx = currentStoryIdx + 1;
      setCurrentStoryIdx(nextIdx);
      setCurrentItemIdx(0);
      setProgress(0);
      onMarkViewed?.(stories[nextIdx]?.id);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (currentItemIdx > 0) {
      setCurrentItemIdx((i) => i - 1);
      setProgress(0);
    } else if (currentStoryIdx > 0) {
      setCurrentStoryIdx((i) => i - 1);
      setCurrentItemIdx(0);
      setProgress(0);
    }
  };

  useEffect(() => {
    if (paused) return;
    setProgress(0);
    startTimeRef.current = Date.now();
    elapsedRef.current = 0;

    const tick = () => {
      const elapsed = Date.now() - startTimeRef.current + elapsedRef.current;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        goNext();
      } else {
        timerRef.current = requestAnimationFrame(tick);
      }
    };
    timerRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(timerRef.current);
  }, [currentStoryIdx, currentItemIdx, paused, duration]);

  if (!currentStory || !currentItem) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <div className="relative w-full h-full max-w-sm mx-auto">
        {/* Progress bars */}
        <div className="absolute top-0 left-0 right-0 z-10 flex gap-1 p-3 pt-safe">
          {currentStory.items.map((_, i) => (
            <div key={i} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-none"
                style={{ width: i < currentItemIdx ? '100%' : i === currentItemIdx ? `${progress}%` : '0%' }}
              />
            </div>
          ))}
        </div>

        {/* Story image */}
        <img
          src={currentItem.media}
          alt="Story"
          className="w-full h-full object-cover"
          onMouseDown={() => setPaused(true)}
          onMouseUp={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
        />

        {/* Tap zones */}
        <button
          className="absolute left-0 top-0 h-full w-1/3 z-20"
          onClick={goPrev}
        />
        <button
          className="absolute right-0 top-0 h-full w-1/3 z-20"
          onClick={goNext}
        />

        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-10 pt-8 px-4 pb-4 bg-gradient-to-b from-black/50 to-transparent">
          <div className="flex items-center justify-between mt-3">
            <Link to={`/profile/${currentStory.author?.username}`} className="flex items-center gap-2" onClick={onClose}>
              <img
                src={currentStory.author?.avatar}
                alt={currentStory.author?.name}
                className="w-9 h-9 rounded-full object-cover border-2 border-white"
              />
              <div>
                <p className="text-white font-semibold text-sm">{currentStory.author?.username}</p>
                <p className="text-white/60 text-xs">
                  {new Date(currentStory.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </Link>
            <button onClick={onClose} className="text-white/90 hover:text-white p-1">
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* View count */}
        <div className="absolute bottom-6 left-0 right-0 flex justify-center">
          <div className="bg-black/40 backdrop-blur-sm rounded-full px-4 py-2 text-white/80 text-xs flex items-center gap-1.5">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {currentStory.viewersCount || 0} views
          </div>
        </div>
      </div>
    </div>
  );
}
