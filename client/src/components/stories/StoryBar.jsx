import React, { useEffect, useState } from 'react';
import { useApp, API } from '../../context/AppContext';
import StoryViewer from './StoryViewer';

const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);

export default function StoryBar() {
  const { user } = useApp();
  const [stories, setStories] = useState([]);
  const [viewingIdx, setViewingIdx] = useState(null);

  useEffect(() => {
    API.get('/stories').then((res) => setStories(res.data)).catch(() => {});
  }, []);

  const hasMyStory = stories.some((s) => s.userId === user.id);
  const myStory = stories.find((s) => s.userId === user.id);
  const otherStories = stories.filter((s) => s.userId !== user.id);

  const allStories = [
    ...(myStory ? [myStory] : []),
    ...otherStories,
  ];

  const markViewed = async (storyId) => {
    try { await API.post(`/stories/${storyId}/view`); } catch { /* ignore */ }
  };

  return (
    <>
      <div className="px-4 py-3">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-1">
          {/* My story / Add story */}
          <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => hasMyStory && setViewingIdx(0)}
              className="relative"
            >
              <div className={hasMyStory ? 'story-ring' : ''}>
                <div className={`${hasMyStory ? '' : 'ring-2 ring-dashed ring-gray-300 dark:ring-gray-600'} rounded-full p-0.5`}>
                  <img
                    src={user.avatar}
                    alt="My Story"
                    className="w-14 h-14 rounded-full object-cover bg-gray-200"
                  />
                </div>
              </div>
              {!hasMyStory && (
                <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-violet-600 rounded-full flex items-center justify-center text-white shadow-md">
                  <PlusIcon />
                </div>
              )}
            </button>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium truncate w-14 text-center">
              {hasMyStory ? 'My Story' : 'Add Story'}
            </span>
          </div>

          {/* Other stories */}
          {allStories
            .filter((s) => s.userId !== user.id)
            .map((story, idx) => {
              const storyIdx = allStories.indexOf(story);
              const isViewed = story.viewers?.includes(user.id);
              return (
                <div key={story.id} className="flex flex-col items-center gap-1.5 flex-shrink-0">
                  <button onClick={() => { setViewingIdx(storyIdx); markViewed(story.id); }}>
                    <div className={isViewed ? 'p-0.5' : 'story-ring'}>
                      <div className={isViewed ? 'ring-2 ring-gray-200 dark:ring-gray-700 rounded-full p-0.5' : 'rounded-full p-0.5'}>
                        <img
                          src={story.author?.avatar}
                          alt={story.author?.name}
                          className="w-14 h-14 rounded-full object-cover bg-gray-200"
                        />
                      </div>
                    </div>
                  </button>
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium truncate w-14 text-center">
                    {story.author?.username}
                  </span>
                </div>
              );
            })}
        </div>
      </div>

      {viewingIdx !== null && allStories[viewingIdx] && (
        <StoryViewer
          stories={allStories}
          initialIdx={viewingIdx}
          onClose={() => setViewingIdx(null)}
          onMarkViewed={markViewed}
        />
      )}
    </>
  );
}
