import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import BottomNav from './components/layout/BottomNav';
import TopBar from './components/layout/TopBar';

const AuthPage = lazy(() => import('./pages/AuthPage'));
const HomePage = lazy(() => import('./pages/HomePage'));
const DiscoverPage = lazy(() => import('./pages/DiscoverPage'));
const MessagesPage = lazy(() => import('./pages/MessagesPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));

function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-violet-600 to-purple-700">
      <div className="text-center text-white animate-fade-in">
        <div className="text-5xl font-black tracking-tight mb-2">
          <span className="text-white">e</span>
          <span className="text-pink-300">ntertainter</span>
        </div>
        <p className="text-violet-200 text-sm font-medium">Your world, your vibe.</p>
        <div className="mt-8 flex gap-2 justify-center">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 rounded-full bg-white/60 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function AppShell() {
  const { user, loading } = useApp();

  if (loading) return <LoadingScreen />;
  if (!user) return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route path="*" element={<AuthPage />} />
      </Routes>
    </Suspense>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <TopBar />
      <main className="max-w-lg mx-auto pb-nav">
        <Suspense fallback={
          <div className="flex justify-center items-center h-40">
            <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
          </div>
        }>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/messages/:userId" element={<MessagesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile/:username" element={<ProfilePage />} />
            <Route path="/profile" element={<Navigate to={`/profile/${user.username}`} replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
