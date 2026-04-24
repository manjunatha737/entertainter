import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp, API } from '../context/AppContext';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const NOTIF_ICONS = {
  like: '❤️',
  comment: '💬',
  follow: '👤',
};

const NOTIF_TEXT = {
  like: 'liked your post',
  comment: 'commented on your post',
  follow: 'started following you',
};

export default function NotificationsPage() {
  const { notifications, fetchNotifications } = useApp();

  useEffect(() => {
    API.post('/users/me/notifications/read').catch(() => {});
    fetchNotifications();
  }, []);

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 px-6 text-center animate-fade-in">
        <div className="text-5xl mb-4">🔔</div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No notifications yet</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          When people like, comment or follow you, it'll show up here.
        </p>
      </div>
    );
  }

  const grouped = {
    today: notifications.filter((n) => Date.now() - new Date(n.createdAt).getTime() < 86400000),
    earlier: notifications.filter((n) => Date.now() - new Date(n.createdAt).getTime() >= 86400000),
  };

  const renderNotif = (notif) => (
    <div
      key={notif.id}
      className={`flex items-center gap-3 px-4 py-4 border-b border-gray-100 dark:border-gray-800 transition-colors ${
        !notif.read ? 'bg-violet-50 dark:bg-violet-900/10' : ''
      }`}
    >
      <div className="relative flex-shrink-0">
        <Link to={`/profile/${notif.fromUser?.username}`}>
          <img
            src={notif.fromUser?.avatar}
            alt={notif.fromUser?.name}
            className="w-11 h-11 rounded-full object-cover"
          />
        </Link>
        <span className="absolute -bottom-0.5 -right-0.5 text-base">{NOTIF_ICONS[notif.type]}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900 dark:text-white">
          <Link to={`/profile/${notif.fromUser?.username}`} className="font-semibold hover:underline">
            {notif.fromUser?.name}
          </Link>
          {' '}
          <span className="text-gray-600 dark:text-gray-400">{NOTIF_TEXT[notif.type]}</span>
        </p>
        <p className="text-xs text-gray-400 mt-0.5">{timeAgo(notif.createdAt)}</p>
      </div>
      {!notif.read && (
        <div className="w-2.5 h-2.5 bg-violet-600 rounded-full flex-shrink-0" />
      )}
    </div>
  );

  return (
    <div className="animate-fade-in">
      {grouped.today.length > 0 && (
        <>
          <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Today</p>
          </div>
          {grouped.today.map(renderNotif)}
        </>
      )}
      {grouped.earlier.length > 0 && (
        <>
          <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Earlier</p>
          </div>
          {grouped.earlier.map(renderNotif)}
        </>
      )}
    </div>
  );
}
