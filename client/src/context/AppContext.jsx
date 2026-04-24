import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

const AppContext = createContext(null);

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const socketRef = useRef(null);

  // Apply dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  // Load current user
  useEffect(() => {
    if (!token) { setLoading(false); return; }
    API.get('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => { localStorage.removeItem('token'); setToken(null); })
      .finally(() => setLoading(false));
  }, [token]);

  // Socket.io connection
  useEffect(() => {
    if (!user) return;
    const socket = io(window.location.origin, { query: { userId: user.id } });
    socketRef.current = socket;

    socket.on('users:online', (ids) => setOnlineUsers(ids));
    socket.on('notification:new', () => fetchNotifications());

    return () => socket.disconnect();
  }, [user]);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await API.get('/users/me/notifications');
      setNotifications(res.data);
    } catch { /* ignore */ }
  }, [user]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const register = async (data) => {
    const res = await API.post('/auth/register', data);
    localStorage.setItem('token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    socketRef.current?.disconnect();
  };

  const updateUser = (updates) => setUser((prev) => ({ ...prev, ...updates }));

  const isOnline = (userId) => onlineUsers.includes(userId);

  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const value = {
    user, token, loading, darkMode, setDarkMode,
    onlineUsers, isOnline, notifications, unreadNotifCount, fetchNotifications,
    unreadMessages, setUnreadMessages,
    login, register, logout, updateUser,
    socket: socketRef,
    API,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

export { API };
