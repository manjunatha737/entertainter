import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp, API } from '../context/AppContext';
import ChatWindow from '../components/chat/ChatWindow';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

export default function MessagesPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user, isOnline } = useApp();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/messages/conversations')
      .then((res) => setConversations(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (userId) {
    return <ChatWindow partnerId={userId} onBack={() => navigate('/messages')} />;
  }

  return (
    <div className="animate-fade-in">
      {loading ? (
        <div className="space-y-0">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-4 border-b border-gray-100 dark:border-gray-800">
              <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded animate-pulse w-1/3" />
                <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded animate-pulse w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
          <div className="text-5xl mb-4">💬</div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No messages yet</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
            Start a conversation by visiting someone's profile and tapping Message.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {conversations.map(({ partner, lastMessage, unreadCount }) => (
            <button
              key={partner?.id}
              onClick={() => navigate(`/messages/${partner?.id}`)}
              className="w-full flex items-center gap-3 px-4 py-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors text-left"
            >
              <div className="relative flex-shrink-0">
                <img src={partner?.avatar} alt={partner?.name} className="w-12 h-12 rounded-full object-cover" />
                {isOnline(partner?.id) && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white dark:border-gray-950" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-semibold ${unreadCount > 0 ? 'text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'}`}>
                    {partner?.name}
                  </span>
                  {lastMessage && (
                    <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                      {timeAgo(lastMessage.createdAt)}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <p className={`text-sm truncate ${unreadCount > 0 ? 'text-gray-900 dark:text-gray-100 font-medium' : 'text-gray-400'}`}>
                    {lastMessage?.senderId === user.id ? 'You: ' : ''}
                    {lastMessage?.content || 'Say hi! 👋'}
                  </p>
                  {unreadCount > 0 && (
                    <span className="ml-2 flex-shrink-0 w-5 h-5 bg-violet-600 rounded-full text-white text-xs flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
