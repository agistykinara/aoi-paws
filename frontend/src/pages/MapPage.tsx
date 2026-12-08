import { MapPin, Search, Star } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { EligibilityTag } from '../components/EligibilityTag';
import { PetShopMap } from '../components/PetShopMap';
import type { PetShop } from '../types';

interface MapPageProps {
  shops: PetShop[];
  onSelectShop: (shopId: number) => void;
}

export const MapPage: React.FC<MapPageProps> = ({ shops, onSelectShop }) => {
  const [search, setSearch] = useState('');
  const [eligibilityFilter, setEligibilityFilter] = useState<string>('all');
  const [focusedShopId, setFocusedShopId] = useState<number | null>(null);

  const filteredShops = useMemo(() => {
    return shops.filter((s) => {
      const matchesSearch =
        !search.trim() ||
        s.shop_name.toLowerCase().includes(search.trim().toLowerCase()) ||
        s.address.toLowerCase().includes(search.trim().toLowerCase());
      const matchesEligibility =
        eligibilityFilter === 'all' || s.eligibility === eligibilityFilter;
      return matchesSearch && matchesEligibility;
    });
  }, [shops, search, eligibilityFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#554B50]">
            Peta Geospasial Pet Shop Kota Pangkalpinang
          </h1>
          <p className="mt-1 text-sm text-[#6F6369]">
            Koordinat lokasi bersumber langsung dari basis data geografis AOI PAWS (OpenStreetMap).
          </p>
        </div>
        <div className="text-xs font-mono-num text-[#6F6369]">
          Menampilkan {filteredShops.length} dari {shops.length} lokasi
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Pencarian & Daftar Lokasi */}
        <aside className="lg:col-span-4 bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-4 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7B6E75] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau alamat pet shop..."
              aria-label="Cari pet shop di peta"
              className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE] text-[#554B50] focus:outline-none focus:border-[#554B50]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA]">
            {[
              { value: 'all', label: 'Semua' },
              { value: 'Layak', label: 'Layak' },
              { value: 'Kurang Layak', label: 'Kurang Layak' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setEligibilityFilter(opt.value)}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  eligibilityFilter === opt.value
                    ? 'bg-[#554B50] text-[#FFFFFF]'
                    : 'text-[#6F6369] hover:text-[#554B50]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
            {filteredShops.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#6F6369] bg-[#FFFFFF] rounded-xl border border-[#EFE5EA]">
                Tidak ada pet shop yang sesuai dengan pencarian.
              </div>
            ) : (
              filteredShops.map((shop) => {
                const active = focusedShopId === shop.shop_id;
                return (
                  <div
                    key={shop.shop_id}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      active
                        ? 'bg-[#C9E7F8]/35 border-[#554B50]'
                        : 'bg-[#FFFFFF] border-[#EFE5EA] hover:border-[#D7C6CE]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setFocusedShopId(shop.shop_id)}
                      className="w-full text-left space-y-2 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-display font-semibold text-sm text-[#554B50] leading-snug">
                          {shop.shop_name}
                        </span>
                        <EligibilityTag eligibility={shop.eligibility} />
                      </div>
                      <p className="text-xs text-[#6F6369] line-clamp-2">
                        <MapPin className="w-3 h-3 inline mr-1 -mt-0.5" aria-hidden="true" />
                        {shop.address}
                      </p>
                      <div className="flex items-center justify-between text-xs text-[#6F6369] font-mono-num pt-1">
                        <span className="inline-flex items-center gap-1 text-[#554B50]">
                          <Star className="w-3 h-3 fill-[#F8D8B8] text-[#B87333]" aria-hidden="true" />
                          {shop.avg_rating !== null ? shop.avg_rating.toFixed(1) : '—'}
                        </span>
                        <span>
                          {shop.latitude.toFixed(5)}, {shop.longitude.toFixed(5)}
                        </span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectShop(shop.shop_id)}
                      className="mt-2.5 w-full py-1.5 rounded-lg bg-[#FFF9F5] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] hover:bg-[#F6C9DC]/40 transition-colors cursor-pointer"
                    >
                      Lihat Detail Lengkap
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* Peta Interaktif */}
        <div className="lg:col-span-8">
          <PetShopMap
            shops={filteredShops}
            selectedShopId={focusedShopId}
            onSelectShop={(id) => setFocusedShopId(id)}
            onOpenDetail={onSelectShop}
            heightClass="h-[560px]"
          />
        </div>
      </div>
    </div>
  );
};
