import React, { useState, useEffect, useRef } from 'react';
import { useApp, API } from '../../context/AppContext';

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
  </svg>
);

const BackIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

function timeStr(dateStr) {
  return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ChatWindow({ partnerId, onBack }) {
  const { user, socket, isOnline } = useApp();
  const [partner, setPartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);
  const typingTimer = useRef(null);

  useEffect(() => {
    API.get(`/users/${partnerId}`).then((r) => setPartner(r.data)).catch(() => {});
    API.get(`/messages/${partnerId}`).then((r) => setMessages(r.data)).catch(() => {});
  }, [partnerId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const sock = socket.current;
    if (!sock) return;

    const onReceive = (msg) => {
      if (
        (msg.senderId === partnerId && msg.receiverId === user.id) ||
        (msg.senderId === user.id && msg.receiverId === partnerId)
      ) {
        setMessages((prev) => {
          if (prev.find((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
    };
    const onTypingStart = (data) => { if (data.senderId === partnerId) setIsTyping(true); };
    const onTypingStop = (data) => { if (data.senderId === partnerId) setIsTyping(false); };

    sock.on('message:receive', onReceive);
    sock.on('typing:start', onTypingStart);
    sock.on('typing:stop', onTypingStop);
    return () => {
      sock.off('message:receive', onReceive);
      sock.off('typing:start', onTypingStart);
      sock.off('typing:stop', onTypingStop);
    };
  }, [partnerId, user.id, socket]);

  const handleSend = async () => {
    if (!text.trim()) return;
    const content = text.trim();
    setText('');
    const tempMsg = {
      id: `temp-${Date.now()}`,
      senderId: user.id,
      receiverId: partnerId,
      content,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);
    socket.current?.emit('message:send', tempMsg);
    try {
      await API.post(`/messages/${partnerId}`, { content });
    } catch { /* ignore */ }
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    socket.current?.emit('typing:start', { senderId: user.id, receiverId: partnerId });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      socket.current?.emit('typing:stop', { senderId: user.id, receiverId: partnerId });
    }, 1500);
  };

  if (!partner) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="flex flex-col h-screen max-h-screen">
      {/* Chat header */}
      <div className="glass border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center gap-3 sticky top-14 z-30">
        <button onClick={onBack} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
          <BackIcon />
        </button>
        <div className="relative">
          <img src={partner.avatar} alt={partner.name} className="w-10 h-10 rounded-full object-cover" />
          {isOnline(partner.id) && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{partner.name}</p>
          <p className="text-xs text-gray-400">
            {isTyping ? (
              <span className="text-violet-500">typing...</span>
            ) : isOnline(partner.id) ? (
              <span className="text-green-500">Online</span>
            ) : (
              `@${partner.username}`
            )}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2 pb-24">
        {messages.map((msg) => {
          const isMine = msg.senderId === user.id;
          return (
            <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              {!isMine && (
                <img src={partner.avatar} alt="" className="w-7 h-7 rounded-full object-cover mr-2 mt-auto flex-shrink-0" />
              )}
              <div className={`max-w-xs lg:max-w-md ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm ${
                    isMine
                      ? 'bg-gradient-to-br from-violet-600 to-purple-600 text-white rounded-br-sm'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
                <span className="text-xs text-gray-400 mt-1 px-1">{timeStr(msg.createdAt)}</span>
              </div>
            </div>
          );
        })}
        {isTyping && (
          <div className="flex justify-start animate-fade-in">
            <img src={partner.avatar} alt="" className="w-7 h-7 rounded-full object-cover mr-2 mt-auto" />
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="fixed bottom-0 left-0 right-0 z-30 glass border-t border-gray-100 dark:border-gray-800 px-4 py-3 safe-bottom">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <img src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
          <div className="flex-1 flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-2.5">
            <input
              type="text"
              value={text}
              onChange={handleTyping}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder="Message..."
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none"
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!text.trim()}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-purple-600 text-white disabled:opacity-40 flex-shrink-0"
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
