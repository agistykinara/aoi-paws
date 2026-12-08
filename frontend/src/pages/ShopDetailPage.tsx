import {
  ArrowLeft,
  Calendar,
  Heart,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  Scissors,
  Star,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { EligibilityTag } from '../components/EligibilityTag';
import { PetShopMap } from '../components/PetShopMap';
import { api } from '../services/api';
import type { PetShopDetail } from '../types';

interface ShopDetailPageProps {
  shopId: number;
  favoriteIds: number[];
  onToggleFavorite: (shopId: number) => void;
  onBack: () => void;
}

export const ShopDetailPage: React.FC<ShopDetailPageProps> = ({
  shopId,
  favoriteIds,
  onToggleFavorite,
  onBack,
}) => {
  const [shop, setShop] = useState<PetShopDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    api
      .getShopById(shopId)
      .then((data) => {
        if (active) setShop(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Gagal memuat detail pet shop.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [shopId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="h-8 w-44 rounded-xl bg-[#FFF9F5] animate-pulse" />
        <div className="h-64 rounded-2xl bg-[#FFF9F5] animate-pulse" />
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-base font-semibold text-[#7A3E1D]">
          {error || 'Data pet shop tidak ditemukan.'}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#554B50] text-[#FFFFFF] text-sm font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar</span>
        </button>
      </div>
    );
  }

  const products = shop.services.filter((s) => s.category === 'produk');
  const services = shop.services.filter((s) => s.category === 'layanan');
  const latestAssessment = shop.assessments[0] || null;
  const isFav = favoriteIds.includes(shop.shop_id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back navigation */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#554B50] hover:underline cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Kembali ke Daftar Pet Shop</span>
      </button>

      {/* Main Summary Header */}
      <section className="bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#554B50]">
                {shop.shop_name}
              </h1>
              <EligibilityTag eligibility={shop.eligibility} />
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm text-[#6F6369] font-mono-num">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#554B50]">
                <Star className="w-4 h-4 fill-[#F8D8B8] text-[#B87333]" aria-hidden="true" />
                {shop.avg_rating !== null ? `${shop.avg_rating.toFixed(1)} / 5.0` : 'Belum ada rating'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{shop.review_count} ulasan pengunjung</span>
              <span aria-hidden="true">·</span>
              <span>
                Total Skor:{' '}
                {latestAssessment ? `${Number(latestAssessment.total_score).toFixed(0)} / 20` : 'Informasi belum tersedia'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(shop.shop_id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors cursor-pointer shrink-0 ${
              isFav
                ? 'bg-[#F6C9DC] border-[#E7ABC5] text-[#7E3050]'
                : 'bg-[#FFFFFF] border-[#EFE5EA] text-[#554B50] hover:bg-[#F6C9DC]/30'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{isFav ? 'Tersimpan di Favorit' : 'Simpan ke Favorit'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-[#EFE5EA]">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#7B6E75]">Alamat Lengkap</div>
            <p className="text-sm text-[#554B50] leading-relaxed flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#6F6369]" aria-hidden="true" />
              <span>{shop.address || 'Informasi belum tersedia'}</span>
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#7B6E75]">Nomor Telepon</div>
            <p className="text-sm text-[#554B50] flex items-center gap-2 font-mono-num">
              <Phone className="w-4 h-4 shrink-0 text-[#6F6369]" aria-hidden="true" />
              <span>{shop.phone || 'Informasi belum tersedia'}</span>
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#7B6E75]">Koordinat Geografis</div>
            <p className="text-sm text-[#554B50] font-mono-num">
              Lat: {shop.latitude.toFixed(6)}, Lng: {shop.longitude.toFixed(6)}
            </p>
          </div>
        </div>

        <div className="space-y-1 pt-2">
          <div className="text-xs font-semibold text-[#7B6E75]">Deskripsi Usaha</div>
          <p className="text-sm text-[#554B50] leading-relaxed">
            {shop.description || 'Informasi belum tersedia'}
          </p>
        </div>
      </section>

      {/* Map + Assessment Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-6 bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-[#554B50]">
            Hasil Penilaian Kelayakan Pet Shop
          </h2>

          {latestAssessment ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F4EEF1]">
                <div className="flex items-center gap-2 text-xs text-[#6F6369]">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Tanggal Penilaian:</span>
                  <span className="font-mono-num font-semibold text-[#554B50]">
                    {latestAssessment.assessment_date || 'Informasi belum tersedia'}
                  </span>
                </div>
                <EligibilityTag eligibility={latestAssessment.eligibility} />
              </div>

              <div className="space-y-3.5">
                {[
                  { label: 'Kebersihan', value: latestAssessment.cleanliness, barColor: 'bg-[#94C99A]' },
                  { label: 'Fasilitas', value: latestAssessment.facilities, barColor: 'bg-[#96CBEB]' },
                  { label: 'Produk', value: latestAssessment.products, barColor: 'bg-[#E9A3C0]' },
                  {
                    label: 'Kualitas Pelayanan',
                    value: latestAssessment.service_quality,
                    barColor: 'bg-[#BFA7E6]',
                  },
                ].map((metric) => (
                  <div key={metric.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#554B50]">{metric.label}</span>
                      <span className="font-mono-num font-semibold text-[#554B50]">
                        {metric.value} / 5
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#F4EEF1] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${metric.barColor}`}
                        style={{ width: `${Math.min(100, (metric.value / 5) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#F4EEF1] flex items-center justify-between">
                <span className="text-sm font-semibold text-[#554B50]">Total Skor Penilaian</span>
                <span className="font-display font-bold text-2xl text-[#554B50] font-mono-num">
                  {Number(latestAssessment.total_score).toFixed(2)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#6F6369]">Informasi belum tersedia</p>
          )}
        </section>

        <section className="lg:col-span-6 space-y-3">
          <h2 className="font-display font-bold text-lg text-[#554B50]">Lokasi pada Peta</h2>
          <PetShopMap shops={[shop]} selectedShopId={shop.shop_id} heightClass="h-[340px]" />
        </section>
      </div>

      {/* Produk & Layanan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#554B50] flex items-center gap-2">
              <Package className="w-4 h-4 text-[#7E3050]" aria-hidden="true" />
              <span>Daftar Produk</span>
            </h2>
            <span className="text-xs font-mono-num text-[#6F6369]">{products.length} item</span>
          </div>

          {products.length === 0 ? (
            <p className="text-sm text-[#6F6369]">Informasi belum tersedia</p>
          ) : (
            <ul className="divide-y divide-[#F4EEF1]">
              {products.map((item) => (
                <li key={item.service_id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#554B50]">{item.service_name}</span>
                    <span className="text-xs font-medium text-[#7E3050] bg-[#F6C9DC]/45 px-2 py-0.5 rounded-md">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#6F6369]">
                    {item.description || 'Informasi belum tersedia'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#554B50] flex items-center gap-2">
              <Scissors className="w-4 h-4 text-[#1E4D6B]" aria-hidden="true" />
              <span>Daftar Layanan</span>
            </h2>
            <span className="text-xs font-mono-num text-[#6F6369]">{services.length} item</span>
          </div>

          {services.length === 0 ? (
            <p className="text-sm text-[#6F6369]">Informasi belum tersedia</p>
          ) : (
            <ul className="divide-y divide-[#F4EEF1]">
              {services.map((item) => (
                <li key={item.service_id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#554B50]">{item.service_name}</span>
                    <span className="text-xs font-medium text-[#1E4D6B] bg-[#C9E7F8]/60 px-2 py-0.5 rounded-md">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#6F6369]">
                    {item.description || 'Informasi belum tersedia'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Ulasan Pengunjung */}
      <section className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-[#554B50] flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#554B50]" aria-hidden="true" />
            <span>Ulasan Pengunjung</span>
          </h2>
          <span className="text-xs font-mono-num text-[#6F6369]">
            {shop.reviews.length} ulasan tercatat
          </span>
        </div>

        {shop.reviews.length === 0 ? (
          <p className="text-sm text-[#6F6369]">Informasi belum tersedia</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shop.reviews.map((rev) => (
              <div
                key={rev.review_id}
                className="p-4 rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#554B50] font-mono-num">
                    <Star className="w-3.5 h-3.5 fill-[#F8D8B8] text-[#B87333]" aria-hidden="true" />
                    <span>Rating {rev.rating} / 5</span>
                  </div>
                  <span className="text-xs text-[#7B6E75] font-mono-num">#{rev.review_id}</span>
                </div>
                <p className="text-sm text-[#554B50] leading-relaxed">
                  {rev.comment || 'Informasi belum tersedia'}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
