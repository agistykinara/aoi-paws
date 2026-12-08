import { Camera, Check, User, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { AuthUser } from '../types';

interface UserProfileModalProps {
  isOpen: boolean;
  user: AuthUser | null;
  token: string | null;
  onClose: () => void;
  onUpdated: (token: string, user: AuthUser) => void;
}

const AVATAR_PRESETS = [
  {
    label: 'Puppy & Kitty',
    url: '/src/assets/images/hero_aoi_paws_cute_1796731009353.jpg',
  },
  {
    label: 'Playful Paws',
    url: '/src/assets/images/about_pet_care_cute_1796731009862.jpg',
  },
  {
    label: 'Delivery Box',
    url: '/src/assets/images/delivery_paws_cute_1796731009003.jpg',
  },
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  user,
  token,
  onClose,
  onUpdated,
}) => {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && isOpen) {
      setUsername(user.username || '');
      setFullName(user.full_name || '');
      setAvatarUrl(user.avatar_url || AVATAR_PRESETS[0].url);
      setError(null);
      setSuccess(null);
    }
  }, [user, isOpen]);

  if (!isOpen || !user || !token) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Format foto harus PNG, JPG, atau WebP.');
      return;
    }
    if (file.size > 700 * 1024) {
      setError('Ukuran foto maksimal 700 KB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      const res = await api.updateProfile(
        {
          username,
          full_name: fullName.trim() || null,
          avatar_url: avatarUrl.trim() || null,
        },
        token
      );
      onUpdated(res.token, res.user);
      setSuccess('Profil berhasil diperbarui.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui profil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#554B50]/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-profile-title"
    >
      <div className="w-full max-w-md bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] shadow-xl p-6 space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#C9E7F8] flex items-center justify-center text-[#1E4D6B]">
              <User className="w-4 h-4" />
            </span>
            <div>
              <h2 id="user-profile-title" className="font-display font-bold text-lg text-[#554B50]">
                Edit Profil Pengunjung
              </h2>
              <p className="text-xs text-[#6F6369]">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6F6369] hover:bg-[#FFF9F5] cursor-pointer"
            aria-label="Tutup modal profil"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current Avatar Preview + File Upload */}
        <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA]">
          <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#E5D8DE] bg-[#FFFFFF] shrink-0 flex items-center justify-center">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Foto profil"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-7 h-7 text-[#7B6E75]" />
            )}
          </div>
          <div className="space-y-1.5 flex-1">
            <div className="text-xs font-semibold text-[#554B50]">Foto Profil</div>
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] hover:bg-[#F6C9DC]/35 transition-colors cursor-pointer">
              <Camera className="w-3.5 h-3.5" />
              <span>Unggah Foto</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {/* Preset Avatars */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[#6F6369]">Atau pilih avatar imut AOI PAWS:</div>
          <div className="grid grid-cols-3 gap-2.5">
            {AVATAR_PRESETS.map((preset) => {
              const selected = avatarUrl === preset.url;
              return (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setAvatarUrl(preset.url)}
                  className={`relative rounded-xl overflow-hidden border p-1 transition-all cursor-pointer ${
                    selected ? 'border-[#554B50] bg-[#FFF9F5]' : 'border-[#EFE5EA]'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-14 object-cover rounded-lg"
                  />
                  <div className="mt-1 text-[11px] font-medium text-[#554B50] truncate text-center">
                    {preset.label}
                  </div>
                  {selected && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#554B50] text-[#FFFFFF] flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[#F8D8B8]/50 border border-[#F8D8B8] text-xs text-[#7A3E1D]">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 rounded-xl bg-[#D8EBD9]/60 border border-[#D8EBD9] text-xs text-[#234E28]">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#554B50] mb-1.5">Username</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username akun"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#554B50] mb-1.5">
              Nama Lengkap
            </label>
            <input
              type="text"
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama lengkap Anda"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] text-sm font-semibold text-[#554B50] hover:bg-[#F4EEF1] cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#554B50] text-[#FFFFFF] text-sm font-semibold hover:bg-[#3F373B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
