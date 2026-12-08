import { Info, Lock, PawPrint, ShieldCheck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { AdminStatusResponse, AuthUser } from '../types';

interface AdminLoginPageProps {
  onSuccess: (token: string, user: AuthUser) => void;
  onCancel: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onSuccess, onCancel }) => {
  const [status, setStatus] = useState<AdminStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

  const [username, setUsername] = useState('Admin AOI PAWS');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getAdminStatus()
      .then((res) => {
        if (active) setStatus(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Gagal memeriksa status admin.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isSetupMode = status && !status.readyForLogin;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (isSetupMode) {
        const res = await api.setupAdmin({ username, email, password });
        onSuccess(res.token, res.user);
      } else {
        const res = await api.loginAdmin({ email, password });
        onSuccess(res.token, res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentikasi admin gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-12 bg-[#FFF9F5]">
      <div className="w-full max-w-md bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-2xl bg-[#F6C9DC] flex items-center justify-center text-[#554B50]">
            {isSetupMode ? <ShieldCheck className="w-5 h-5" /> : <PawPrint className="w-5 h-5" />}
          </span>
          <div>
            <h1 className="font-display font-bold text-xl text-[#554B50]">
              {isSetupMode ? 'Pengaturan Admin Awal' : 'Login Admin AOI PAWS'}
            </h1>
            <p className="text-xs text-[#6F6369]">
              {isSetupMode
                ? 'Buat kredensial admin pertama untuk mengelola data pet shop.'
                : 'Masuk untuk mengelola pet shop, layanan, ulasan, dan penilaian.'}
            </p>
          </div>
        </div>

        {/* Schema Role Notice */}
        <div className="p-3.5 rounded-xl bg-[#C9E7F8]/35 border border-[#C9E7F8] text-xs text-[#1E4D6B] leading-relaxed flex items-start gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            {status?.schemaNotice ||
              'Tabel users pada database belum memiliki kolom role. Akses admin dipisahkan secara ketat dari akun pengunjung.'}
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#F8D8B8]/45 border border-[#F8D8B8] text-xs text-[#7A3E1D]">
            {error}
          </div>
        )}

        {loadingStatus ? (
          <div className="h-44 rounded-xl bg-[#FFF9F5] animate-pulse" />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSetupMode && (
              <div>
                <label className="block text-xs font-semibold text-[#554B50] mb-1.5">
                  Nama Admin
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#554B50] mb-1.5">
                Email Admin
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aoipaws.id"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#554B50] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={isSetupMode ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSetupMode ? 'Minimal 8 karakter' : 'Masukkan password admin'}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2.5 rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] text-sm font-semibold text-[#554B50] hover:bg-[#F4EEF1] transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#554B50] text-[#FFFFFF] text-sm font-semibold hover:bg-[#3F373B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? 'Memproses...'
                    : isSetupMode
                      ? 'Simpan Admin & Masuk'
                      : 'Masuk Dashboard'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
