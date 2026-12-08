import { Heart, X } from 'lucide-react';
import React, { useState } from 'react';
import { api } from '../services/api';
import type { AuthUser } from '../types';

interface UserAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, user: AuthUser) => void;
}

export const UserAuthModal: React.FC<UserAuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'register') {
        const res = await api.registerUser({ username, email, password });
        onSuccess(res.token, res.user);
      } else {
        const res = await api.loginUser({ email, password });
        onSuccess(res.token, res.user);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentikasi gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#554B50]/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-auth-title"
    >
      <div className="w-full max-w-md bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] shadow-xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#F6C9DC] flex items-center justify-center text-[#554B50]">
              <Heart className="w-4 h-4" />
            </span>
            <div>
              <h2 id="user-auth-title" className="font-display font-bold text-lg text-[#554B50]">
                {mode === 'login' ? 'Masuk Akun Pengunjung' : 'Daftar Akun Pengunjung'}
              </h2>
              <p className="text-xs text-[#6F6369]">
                Simpan daftar pet shop favorit Anda di AOI PAWS.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6F6369] hover:bg-[#FFF9F5] cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FFF9F5] border border-[#EFE5EA]">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-[#FFFFFF] text-[#554B50] shadow-xs' : 'text-[#6F6369]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              mode === 'register' ? 'bg-[#FFFFFF] text-[#554B50] shadow-xs' : 'text-[#6F6369]'
            }`}
          >
            Daftar Baru
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#F8D8B8]/40 border border-[#F8D8B8] text-xs text-[#7A3E1D]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-[#554B50] mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nama pengguna"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#554B50] mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#554B50] mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={mode === 'register' ? 6 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Minimal 6 karakter' : 'Masukkan password'}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-[#554B50] text-[#FFFFFF] text-sm font-semibold hover:bg-[#3F373B] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting
              ? 'Memproses...'
              : mode === 'login'
                ? 'Masuk Akun'
                : 'Buat Akun Pengunjung'}
          </button>
        </form>
      </div>
    </div>
  );
};
