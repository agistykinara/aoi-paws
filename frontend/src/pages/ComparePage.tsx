import { Check, Star, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { EligibilityTag } from '../components/EligibilityTag';
import { api } from '../services/api';
import type { PetShop, PetShopDetail } from '../types';

interface ComparePageProps {
  shops: PetShop[];
  compareIds: number[];
  onToggleCompare: (shopId: number) => void;
  onSelectShop: (shopId: number) => void;
}

export const ComparePage: React.FC<ComparePageProps> = ({
  shops,
  compareIds,
  onToggleCompare,
  onSelectShop,
}) => {
  const [details, setDetails] = useState<PetShopDetail[]>([]);
  const [loading, setLoading] = useState(false);

  const activeIds =
    compareIds.length > 0 ? compareIds : shops.slice(0, 2).map((s) => s.shop_id);

  useEffect(() => {
    if (activeIds.length === 0) {
      setDetails([]);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all(activeIds.map((id) => api.getShopById(id)))
      .then((res) => {
        if (active) setDetails(res);
      })
      .catch(() => {
        if (active) setDetails([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeIds.join(',')]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#554B50]">
          Perbandingan Pet Shop &amp; Hasil Penilaian
        </h1>
        <p className="mt-1 text-sm text-[#6F6369]">
          Pilih hingga 3 pet shop di Kota Pangkalpinang untuk membandingkan kriteria kelayakan,
          rating ulasan, serta daftar produk dan layanan.
        </p>
      </div>

      {/* Selector Chips */}
      <div className="bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-4 space-y-3">
        <div className="text-xs font-semibold text-[#554B50]">
          Pilih Pet Shop untuk Dibandingkan (Maksimal 3)
        </div>
        <div className="flex flex-wrap gap-2">
          {shops.map((shop) => {
            const selected = activeIds.includes(shop.shop_id);
            return (
              <button
                key={shop.shop_id}
                type="button"
                onClick={() => onToggleCompare(shop.shop_id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#554B50] border-[#554B50] text-[#FFFFFF]'
                    : 'bg-[#FFFFFF] border-[#EFE5EA] text-[#554B50] hover:bg-[#F6C9DC]/35'
                }`}
              >
                {selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{shop.shop_name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Table */}
      {loading ? (
        <div className="h-72 rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA] animate-pulse" />
      ) : details.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA] text-sm text-[#6F6369] text-center">
          Pilih minimal 1 pet shop di atas untuk melihat perbandingan.
        </div>
      ) : (
        <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#FFF9F5] border-b border-[#EFE5EA]">
                <th className="p-4 text-xs font-semibold text-[#6F6369] w-52">Aspek Penilaian</th>
                {details.map((shop) => (
                  <th key={shop.shop_id} className="p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectShop(shop.shop_id)}
                        className="font-display font-bold text-base text-[#554B50] hover:underline text-left cursor-pointer"
                      >
                        {shop.shop_name}
                      </button>
                      {compareIds.includes(shop.shop_id) && (
                        <button
                          type="button"
                          onClick={() => onToggleCompare(shop.shop_id)}
                          aria-label={`Hapus ${shop.shop_name}`}
                          className="p-1 rounded-lg text-[#7B6E75] hover:bg-[#EFE5EA] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EEF1] text-sm text-[#554B50]">
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Status Kelayakan</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4">
                    <EligibilityTag eligibility={shop.eligibility} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Total Skor Penilaian</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 font-mono-num font-bold text-base">
                    {shop.total_score !== null ? `${shop.total_score.toFixed(2)} / 20` : 'Informasi belum tersedia'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Kebersihan</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 font-mono-num">
                    {shop.cleanliness !== null ? `${shop.cleanliness} / 5` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Fasilitas</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 font-mono-num">
                    {shop.facilities !== null ? `${shop.facilities} / 5` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Produk</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 font-mono-num">
                    {shop.products !== null ? `${shop.products} / 5` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Kualitas Pelayanan</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 font-mono-num">
                    {shop.service_quality !== null ? `${shop.service_quality} / 5` : '—'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Rata-rata Rating Ulasan</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 font-mono-num">
                    {shop.avg_rating !== null ? (
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-[#F8D8B8] text-[#B87333]" aria-hidden="true" />
                        {shop.avg_rating.toFixed(1)} ({shop.review_count} ulasan)
                      </span>
                    ) : (
                      'Belum ada ulasan'
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Produk &amp; Layanan</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 align-top">
                    {shop.services.length === 0 ? (
                      <span className="text-xs text-[#6F6369]">Informasi belum tersedia</span>
                    ) : (
                      <ul className="space-y-1 text-xs">
                        {shop.services.map((srv) => (
                          <li key={srv.service_id}>
                            <span className="font-semibold">{srv.service_name}</span>{' '}
                            <span className="text-[#6F6369]">({srv.category})</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Alamat</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 text-xs text-[#6F6369] leading-relaxed">
                    {shop.address}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Telepon</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 text-xs font-mono-num">
                    {shop.phone || 'Informasi belum tersedia'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[#6F6369]">Tanggal Penilaian</td>
                {details.map((shop) => (
                  <td key={shop.shop_id} className="p-4 text-xs font-mono-num">
                    {shop.assessment_date || 'Informasi belum tersedia'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
