import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const EyeIcon = ({ open }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
    {open ? (
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    )}
  </svg>
);

const DEMO_ACCOUNTS = [
  { email: 'alex@example.com', label: 'Alex (Photographer)', avatar: 'https://ui-avatars.com/api/?name=Alex+Johnson&background=7C3AED&color=fff&size=128' },
  { email: 'maya@example.com', label: 'Maya (Artist)', avatar: 'https://ui-avatars.com/api/?name=Maya+Patel&background=EC4899&color=fff&size=128' },
  { email: 'carlos@example.com', label: 'Carlos (Filmmaker)', avatar: 'https://ui-avatars.com/api/?name=Carlos+Rivera&background=F97316&color=fff&size=128' },
];

export default function AuthPage() {
  const { login, register } = useApp();
  const [mode, setMode] = useState('login'); // login | register
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading('submit');
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
        await register(form);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(null);
    }
  };

  const handleDemo = async (email) => {
    setLoading(email);
    setError('');
    try {
      await login(email, 'password123');
    } catch {
      setError('Demo login failed');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-violet-600 via-purple-600 to-pink-600">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-white">
        <div className="mb-6 animate-fade-in">
          <div className="text-5xl font-black tracking-tight mb-1">
            <span className="text-white">entert</span>
            <span className="text-pink-200">aintr</span>
          </div>
          <p className="text-violet-200 font-medium text-lg">Your world, your vibe.</p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6 animate-fade-in">
          {[
            { emoji: '⚡', label: 'ZAP Posts', desc: 'Post in 3 seconds' },
            { emoji: '✨', label: 'Sparks', desc: '24hr stories' },
            { emoji: '💬', label: 'Echo', desc: 'Encrypted DMs' },
          ].map((f) => (
            <div key={f.label} className="bg-white/10 backdrop-blur rounded-2xl p-3">
              <div className="text-2xl mb-1">{f.emoji}</div>
              <div className="text-xs font-bold">{f.label}</div>
              <div className="text-xs text-violet-200">{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Auth Card */}
      <div className="bg-white dark:bg-gray-900 rounded-t-3xl p-6 shadow-2xl">
        {/* Tabs */}
        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 mb-6">
          {['login', 'register'].map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(''); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                mode === m
                  ? 'bg-white dark:bg-gray-700 text-violet-700 dark:text-violet-300 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {m === 'login' ? 'Sign In' : 'Join Now'}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <input type="text" placeholder="Full Name" required value={form.name} onChange={set('name')} className="input-field" />
              <input
                type="text"
                placeholder="Username (no spaces)"
                required
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value.toLowerCase().replace(/\s/g, '') }))}
                className="input-field"
              />
            </>
          )}
          <input type="email" placeholder="Email address" required value={form.email} onChange={set('email')} className="input-field" />
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="Password"
              required
              value={form.password}
              onChange={set('password')}
              className="input-field pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
            >
              <EyeIcon open={showPw} />
            </button>
          </div>

          <button
            type="submit"
            disabled={loading === 'submit'}
            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading === 'submit' ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* Demo accounts */}
        <div className="mt-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
            <span className="text-xs text-gray-400 font-medium">Try a demo account</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
          </div>
          <div className="flex gap-3 justify-center">
            {DEMO_ACCOUNTS.map((d) => (
              <button
                key={d.email}
                onClick={() => handleDemo(d.email)}
                disabled={!!loading}
                className="flex flex-col items-center gap-1.5 group disabled:opacity-50"
              >
                <div className="relative">
                  <img
                    src={d.avatar}
                    alt={d.label}
                    className="w-12 h-12 rounded-2xl object-cover shadow-md group-hover:scale-105 transition-transform duration-200"
                  />
                  {loading === d.email && (
                    <div className="absolute inset-0 bg-black/40 rounded-2xl flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium text-center leading-tight w-16">{d.label.split(' (')[0]}</span>
              </button>
            ))}
          </div>
          <p className="text-center text-xs text-gray-400 mt-2">Password: <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">password123</code></p>
        </div>
      </div>
    </div>
  );
}
