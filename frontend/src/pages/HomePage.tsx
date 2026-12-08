import { ArrowRight, Compass, LogOut, MapPin, Pencil, Phone, Star, User } from 'lucide-react';
import React from 'react';
import { EligibilityTag } from '../components/EligibilityTag';
import { PetShopMap } from '../components/PetShopMap';
import type { AppPage, AuthUser, DashboardStats, PetShop } from '../types';

interface HomePageProps {
  stats: DashboardStats | null;
  shops: PetShop[];
  loading: boolean;
  visitorUser: AuthUser | null;
  onOpenUserAuth: () => void;
  onOpenUserProfile: () => void;
  onLogoutUser: () => void;
  onNavigate: (page: AppPage) => void;
  onSelectShop: (shopId: number) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  stats,
  shops,
  loading,
  visitorUser,
  onOpenUserAuth,
  onOpenUserProfile,
  onLogoutUser,
  onNavigate,
  onSelectShop,
}) => {
  const recommended = stats?.recommendedShops ?? [];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="bg-[#FFF9F5] border-b border-[#EFE5EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="text-sm font-medium text-[#6F6369]">
                Kota Pangkalpinang · Kepulauan Bangka Belitung
              </div>

              <h1 className="font-display font-extrabold text-[clamp(2.1rem,3.8vw,3.35rem)] leading-[1.1] tracking-tight text-[#554B50] text-balance">
                Find the Best Care for Your Furry Friends.
              </h1>

              <p className="text-base sm:text-lg text-[#6F6369] leading-relaxed max-w-xl">
                AOI PAWS memetakan persebaran lokasi pet shop di Kota Pangkalpinang lengkap dengan
                daftar produk dan layanan, ulasan pengunjung, serta hasil penilaian kelayakan usaha
                yang terstruktur.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('shops')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#554B50] text-[#FFFFFF] text-sm font-semibold hover:bg-[#3F373B] transition-colors duration-150 cursor-pointer"
                >
                  <span>Explore Pet Shops</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C9E7F8] text-[#1E4D6B] text-sm font-semibold hover:bg-[#B4DCF4] transition-colors duration-150 cursor-pointer"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>Explore Map</span>
                </button>
                {visitorUser ? (
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA] text-xs font-semibold text-[#554B50]">
                    <button
                      type="button"
                      onClick={onOpenUserProfile}
                      className="inline-flex items-center gap-2 hover:text-[#7E3050] cursor-pointer"
                      title="Edit profil"
                    >
                      {visitorUser.avatar_url ? (
                        <img
                          src={visitorUser.avatar_url}
                          alt={visitorUser.username}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-3.5 h-3.5 text-[#7E3050]" aria-hidden="true" />
                      )}
                      <span>{visitorUser.full_name || visitorUser.username}</span>
                      <Pencil className="w-3 h-3 text-[#7B6E75]" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={onLogoutUser}
                      className="ml-1 pl-2 border-l border-[#EFE5EA] text-[#7B6E75] hover:text-[#554B50] cursor-pointer"
                      aria-label="Keluar akun user"
                      title="Keluar akun"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onOpenUserAuth}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#F6C9DC]/55 text-[#7E3050] text-sm font-semibold hover:bg-[#F6C9DC]/80 transition-colors duration-150 cursor-pointer"
                  >
                    <User className="w-4 h-4" aria-hidden="true" />
                    <span>Login User</span>
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 flex items-stretch">
              <div className="w-full rounded-2xl overflow-hidden border border-[#EFE5EA] bg-[#FFFFFF] shadow-sm min-h-[260px]">
                <img
                  src="/src/assets/images/hero_aoi_paws_cute_1796731009353.jpg"
                  alt="Ilustrasi kawaii kucing dan anjing AOI PAWS"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover aspect-video lg:aspect-auto"
                />
              </div>
            </div>
          </div>

          {/* 4-column Real Database Statistics Strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5">
              <div className="text-xs font-medium text-[#6F6369]">Total Pet Shop Terdata</div>
              <div className="mt-2 font-display font-bold text-3xl text-[#554B50] font-mono-num">
                {loading ? '—' : stats?.totalShops ?? 0}
              </div>
            </div>
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5">
              <div className="text-xs font-medium text-[#234E28]">Status Layak</div>
              <div className="mt-2 font-display font-bold text-3xl text-[#234E28] font-mono-num">
                {loading ? '—' : stats?.eligibleCount ?? 0}
              </div>
            </div>
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5">
              <div className="text-xs font-medium text-[#7A3E1D]">Status Kurang Layak</div>
              <div className="mt-2 font-display font-bold text-3xl text-[#7A3E1D] font-mono-num">
                {loading ? '—' : stats?.lessEligibleCount ?? 0}
              </div>
            </div>
            <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5">
              <div className="text-xs font-medium text-[#6F6369]">Rata-rata Rating Ulasan</div>
              <div className="mt-2 font-display font-bold text-3xl text-[#554B50] font-mono-num">
                {loading ? '—' : stats ? stats.averageRating.toFixed(1) : '0.0'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rekomendasi Pet Shop */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#554B50]">
              Rekomendasi Pet Shop Terverifikasi
            </h2>
            <p className="mt-1 text-sm text-[#6F6369]">
              Diurutkan berdasarkan status kelayakan, total skor penilaian, dan rata-rata rating
              pengunjung.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shops')}
            className="text-sm font-semibold text-[#554B50] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat seluruh daftar &rarr;
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA] animate-pulse" />
            ))}
          </div>
        ) : recommended.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA] text-sm text-[#6F6369]">
            Belum ada data rekomendasi pet shop.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommended.map((shop) => (
              <article
                key={shop.shop_id}
                className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-6 flex flex-col justify-between gap-5 hover:border-[#D7C6CE] transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display font-bold text-lg text-[#554B50] leading-snug">
                      {shop.shop_name}
                    </h3>
                    <EligibilityTag eligibility={shop.eligibility} />
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#6F6369] font-mono-num">
                    <span className="inline-flex items-center gap-1 text-[#554B50] font-semibold">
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

                  <p className="text-sm text-[#6F6369] line-clamp-2 leading-relaxed">
                    <MapPin className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5 text-[#7B6E75]" aria-hidden="true" />
                    {shop.address}
                  </p>

                  <p className="text-xs text-[#7B6E75]">
                    <Phone className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" aria-hidden="true" />
                    {shop.phone || 'Informasi belum tersedia'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectShop(shop.shop_id)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] text-sm font-semibold text-[#554B50] hover:bg-[#F6C9DC]/40 transition-colors cursor-pointer"
                >
                  View Details
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Peta Persebaran Pet Shop */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#554B50]">
              Peta Persebaran Pet Shop Pangkalpinang
            </h2>
            <p className="mt-1 text-sm text-[#6F6369]">
              Klik penanda lokasi untuk melihat ringkasan kelayakan, rating, dan detail pet shop.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="text-sm font-semibold text-[#1E4D6B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buka peta layar penuh &rarr;
          </button>
        </div>

        <PetShopMap
          shops={shops}
          onOpenDetail={onSelectShop}
          heightClass="h-[420px]"
        />
      </section>
    </div>
  );
};
