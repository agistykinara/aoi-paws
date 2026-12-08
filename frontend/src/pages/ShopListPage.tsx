import {
  GitCompareArrows,
  Heart,
  LogOut,
  MapPin,
  Pencil,
  Phone,
  Search,
  Star,
  User,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { EligibilityTag } from '../components/EligibilityTag';
import type { AppPage, AuthUser, PetShop } from '../types';

interface ShopListPageProps {
  shops: PetShop[];
  loading: boolean;
  visitorUser: AuthUser | null;
  favoriteIds: number[];
  compareIds: number[];
  onToggleCompare: (shopId: number) => void;
  onToggleFavorite: (shopId: number) => void;
  onOpenUserAuth: () => void;
  onOpenUserProfile: () => void;
  onLogoutUser: () => void;
  onSelectShop: (shopId: number) => void;
  onNavigate: (page: AppPage) => void;
}

export const ShopListPage: React.FC<ShopListPageProps> = ({
  shops,
  loading,
  visitorUser,
  favoriteIds,
  compareIds,
  onToggleCompare,
  onToggleFavorite,
  onOpenUserAuth,
  onOpenUserProfile,
  onLogoutUser,
  onSelectShop,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [eligibilityFilter, setEligibilityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const filteredShops = useMemo(() => {
    return shops.filter((shop) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        shop.shop_name.toLowerCase().includes(q) ||
        shop.address.toLowerCase().includes(q);
      const matchesEligibility =
        eligibilityFilter === 'all' || shop.eligibility === eligibilityFilter;
      const matchesCategory =
        categoryFilter === 'all' ||
        shop.services_categories.includes(categoryFilter as 'produk' | 'layanan');
      const matchesFavorite = !favoritesOnly || favoriteIds.includes(shop.shop_id);
      return matchesSearch && matchesEligibility && matchesCategory && matchesFavorite;
    });
  }, [shops, search, eligibilityFilter, categoryFilter, favoritesOnly, favoriteIds]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & User Favorites Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#554B50]">
            Daftar Pet Shop Kota Pangkalpinang
          </h1>
          <p className="mt-1 text-sm text-[#6F6369]">
            Temukan informasi usaha, rating pengunjung, layanan tersedia, dan hasil penilaian
            kelayakan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {visitorUser ? (
            <>
              <button
                type="button"
                onClick={() => setFavoritesOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  favoritesOnly
                    ? 'bg-[#F6C9DC] border-[#E7ABC5] text-[#554B50]'
                    : 'bg-[#FFF9F5] border-[#EFE5EA] text-[#554B50]'
                }`}
              >
                <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Favorit Saya ({favoriteIds.length})</span>
              </button>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] text-xs text-[#554B50]">
                <button
                  type="button"
                  onClick={onOpenUserProfile}
                  className="inline-flex items-center gap-2 px-1.5 py-0.5 rounded-lg hover:bg-[#F6C9DC]/35 transition-colors cursor-pointer"
                  title="Edit profil pengguna"
                >
                  {visitorUser.avatar_url ? (
                    <img
                      src={visitorUser.avatar_url}
                      alt={visitorUser.full_name || visitorUser.username}
                      className="w-5 h-5 rounded-full object-cover border border-[#E5D8DE]"
                    />
                  ) : (
                    <User className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span className="font-medium">
                    {visitorUser.full_name || visitorUser.username}
                  </span>
                  <Pencil className="w-3 h-3 text-[#7B6E75]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFavoritesOnly(false);
                    onLogoutUser();
                  }}
                  className="ml-0.5 p-1 text-[#7B6E75] hover:text-[#554B50] cursor-pointer"
                  title="Keluar akun pengunjung"
                  aria-label="Keluar akun pengunjung"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenUserAuth}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] hover:bg-[#F6C9DC]/35 transition-colors cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Masuk untuk Simpan Favorit</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-5 relative">
          <Search className="w-4 h-4 text-[#7B6E75] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari berdasarkan nama pet shop atau alamat..."
            aria-label="Cari pet shop"
            className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE] text-[#554B50] focus:outline-none focus:border-[#554B50]"
          />
        </div>

        <div className="lg:col-span-4 flex items-center gap-1 p-1 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA]">
          {[
            { value: 'all', label: 'Semua Status' },
            { value: 'Layak', label: 'Layak' },
            { value: 'Kurang Layak', label: 'Kurang Layak' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setEligibilityFilter(opt.value)}
              className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                eligibilityFilter === opt.value
                  ? 'bg-[#554B50] text-[#FFFFFF]'
                  : 'text-[#6F6369] hover:text-[#554B50]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="lg:col-span-3 flex items-center gap-1 p-1 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA]">
          {[
            { value: 'all', label: 'Semua Kategori' },
            { value: 'produk', label: 'Produk' },
            { value: 'layanan', label: 'Layanan' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCategoryFilter(opt.value)}
              className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                categoryFilter === opt.value
                  ? 'bg-[#C9E7F8] text-[#1E4D6B]'
                  : 'text-[#6F6369] hover:text-[#554B50]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Compare Bar */}
      {compareIds.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#E8DDF8]/50 border border-[#DFCFF5] text-sm text-[#554B50]">
          <div>
            <span className="font-semibold font-mono-num">{compareIds.length}</span> pet shop
            dipilih untuk dibandingkan (maksimal 3).
          </div>
          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold hover:bg-[#3F373B] transition-colors cursor-pointer whitespace-nowrap"
          >
            <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bandingkan Sekarang</span>
          </button>
        </div>
      )}

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA] animate-pulse" />
          ))}
        </div>
      ) : filteredShops.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA] text-center space-y-2">
          <p className="font-display font-semibold text-base text-[#554B50]">
            Tidak ada pet shop yang cocok dengan filter saat ini.
          </p>
          <p className="text-sm text-[#6F6369]">
            Coba ubah kata kunci pencarian atau reset filter kelayakan dan kategori.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredShops.map((shop) => {
            const isFav = favoriteIds.includes(shop.shop_id);
            const isCompared = compareIds.includes(shop.shop_id);

            return (
              <article
                key={shop.shop_id}
                className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-6 flex flex-col justify-between gap-5 hover:border-[#D7C6CE] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display font-bold text-lg text-[#554B50] leading-snug">
                      {shop.shop_name}
                    </h2>
                    <EligibilityTag eligibility={shop.eligibility} />
                  </div>

                  {/* Unboxed metadata row */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6F6369] font-mono-num">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#554B50]">
                      <Star className="w-3.5 h-3.5 fill-[#F8D8B8] text-[#B87333]" aria-hidden="true" />
                      {shop.avg_rating !== null ? shop.avg_rating.toFixed(1) : '—'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{shop.review_count} ulasan</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Skor {shop.total_score !== null ? shop.total_score.toFixed(0) : '—'}/20
                    </span>
                  </div>

                  <p className="text-sm text-[#6F6369] leading-relaxed">
                    <MapPin className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5 text-[#7B6E75]" aria-hidden="true" />
                    {shop.address}
                  </p>

                  <p className="text-xs text-[#7B6E75]">
                    <Phone className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" aria-hidden="true" />
                    {shop.phone || 'Informasi belum tersedia'}
                  </p>

                  <p className="text-sm text-[#554B50]/85 line-clamp-2 leading-relaxed">
                    {shop.description || 'Informasi belum tersedia'}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#F4EEF1] flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectShop(shop.shop_id)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold hover:bg-[#3F373B] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleCompare(shop.shop_id)}
                    aria-label={isCompared ? 'Hapus dari perbandingan' : 'Tambah ke perbandingan'}
                    title={isCompared ? 'Hapus dari perbandingan' : 'Bandingkan'}
                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      isCompared
                        ? 'bg-[#E8DDF8] border-[#C9B3EC] text-[#554B50]'
                        : 'bg-[#FFF9F5] border-[#EFE5EA] text-[#6F6369] hover:text-[#554B50]'
                    }`}
                  >
                    <GitCompareArrows className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(shop.shop_id)}
                    aria-label={isFav ? 'Hapus dari favorit' : 'Simpan ke favorit'}
                    title={isFav ? 'Hapus dari favorit' : 'Simpan ke favorit'}
                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                      isFav
                        ? 'bg-[#F6C9DC] border-[#E7ABC5] text-[#7E3050]'
                        : 'bg-[#FFF9F5] border-[#EFE5EA] text-[#6F6369] hover:text-[#7E3050]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
