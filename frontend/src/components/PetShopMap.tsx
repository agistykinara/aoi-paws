import L from 'leaflet';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import type { PetShop } from '../types';

const PANGKALPINANG_CENTER: [number, number] = [-2.125, 106.115];

interface PetShopMapProps {
  shops: PetShop[];
  selectedShopId?: number | null;
  onSelectShop?: (shopId: number) => void;
  onOpenDetail?: (shopId: number) => void;
  heightClass?: string;
  interactivePicker?: boolean;
  pickedCoords?: { latitude: number; longitude: number } | null;
  onPickCoords?: (coords: { latitude: number; longitude: number }) => void;
}

function createPinIcon(eligibility: 'Layak' | 'Kurang Layak' | null, isSelected: boolean): L.DivIcon {
  const fill =
    eligibility === 'Layak'
      ? '#6AA873'
      : eligibility === 'Kurang Layak'
        ? '#D9824C'
        : '#8B7D84';
  const ring = isSelected ? '#554B50' : '#FFFFFF';
  const size = isSelected ? 38 : 32;

  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="18" cy="18" r="15" fill="${fill}" stroke="${ring}" stroke-width="3"/>
      <circle cx="13.5" cy="14" r="1.8" fill="#FFFFFF"/>
      <circle cx="18" cy="12" r="1.8" fill="#FFFFFF"/>
      <circle cx="22.5" cy="14" r="1.8" fill="#FFFFFF"/>
      <path d="M18 16.5C15.5 16.5 13.8 18.6 14 20.6C14.2 22.1 15.6 22.8 18 22.8C20.4 22.8 21.8 22.1 22 20.6C22.2 18.6 20.5 16.5 18 16.5Z" fill="#FFFFFF"/>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'aoi-marker-icon',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const PetShopMap: React.FC<PetShopMapProps> = ({
  shops,
  selectedShopId,
  onSelectShop,
  onOpenDetail,
  heightClass = 'h-[480px]',
  interactivePicker = false,
  pickedCoords,
  onPickCoords,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] =
      shops.length === 1 && Number.isFinite(shops[0].latitude) && Number.isFinite(shops[0].longitude)
        ? [shops[0].latitude, shops[0].longitude]
        : PANGKALPINANG_CENTER;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: shops.length === 1 ? 15 : 13,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Handle coordinate picker click
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !interactivePicker || !onPickCoords) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      onPickCoords({
        latitude: Number(e.latlng.lat.toFixed(7)),
        longitude: Number(e.latlng.lng.toFixed(7)),
      });
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [interactivePicker, onPickCoords]);

  // Render picked marker in admin picker mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !interactivePicker) return;

    if (pickerMarkerRef.current) {
      pickerMarkerRef.current.remove();
      pickerMarkerRef.current = null;
    }

    if (pickedCoords && Number.isFinite(pickedCoords.latitude) && Number.isFinite(pickedCoords.longitude)) {
      const marker = L.marker([pickedCoords.latitude, pickedCoords.longitude], {
        icon: createPinIcon('Layak', true),
      }).addTo(map);
      pickerMarkerRef.current = marker;
    }
  }, [interactivePicker, pickedCoords]);

  // Render pet shop markers
  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const validShops = shops.filter(
      (s) => Number.isFinite(s.latitude) && Number.isFinite(s.longitude)
    );

    validShops.forEach((shop) => {
      const isSelected = selectedShopId === shop.shop_id;
      const marker = L.marker([shop.latitude, shop.longitude], {
        icon: createPinIcon(shop.eligibility, isSelected),
      });

      const ratingText =
        shop.avg_rating !== null ? `${shop.avg_rating.toFixed(1)} / 5 (${shop.review_count} ulasan)` : 'Belum ada rating';
      const statusText = shop.eligibility || 'Belum dinilai';
      const statusBg =
        shop.eligibility === 'Layak'
          ? 'background:#D8EBD9;color:#234E28;'
          : shop.eligibility === 'Kurang Layak'
            ? 'background:#F8D8B8;color:#7A3E1D;'
            : 'background:#F4EEF1;color:#6F6369;';

      const popupEl = document.createElement('div');
      popupEl.className = 'p-1 min-w-[220px] max-w-[260px]';
      popupEl.innerHTML = `
        <div style="font-family:'Plus Jakarta Sans',sans-serif;font-weight:700;font-size:14px;color:#554B50;margin-bottom:4px;">
          ${escapeHtml(shop.shop_name)}
        </div>
        <div style="font-size:12px;color:#6F6369;line-height:1.4;margin-bottom:8px;">
          ${escapeHtml(shop.address)}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;font-size:12px;">
          <span style="${statusBg}padding:3px 8px;border-radius:6px;font-weight:600;">${escapeHtml(statusText)}</span>
          <span style="color:#554B50;font-weight:600;">★ ${escapeHtml(ratingText)}</span>
        </div>
      `;

      if (onOpenDetail) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'Lihat Detail Pet Shop';
        btn.style.cssText =
          'width:100%;padding:7px 12px;border-radius:10px;background:#554B50;color:#FFFFFF;font-size:12px;font-weight:600;border:none;cursor:pointer;';
        btn.onclick = () => onOpenDetail(shop.shop_id);
        popupEl.appendChild(btn);
      }

      marker.bindPopup(popupEl, { className: 'aoi-leaflet-popup' });

      marker.on('click', () => {
        if (onSelectShop) onSelectShop(shop.shop_id);
      });

      marker.addTo(layer);

      if (isSelected) {
        map.setView([shop.latitude, shop.longitude], 15, { animate: true });
        marker.openPopup();
      }
    });
  }, [shops, selectedShopId, onSelectShop, onOpenDetail]);

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleResetCenter = () => {
    mapRef.current?.setView(PANGKALPINANG_CENTER, 13, { animate: true });
  };

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-[#EFE5EA] bg-[#C9E7F8]/25`}>
      <div ref={containerRef} className="w-full h-full" />

      {/* Custom accessible map zoom controls */}
      <div className="absolute top-3 right-3 z-[400] flex flex-col gap-1.5 bg-[#FFFFFF]/95 p-1.5 rounded-xl border border-[#EFE5EA] shadow-sm">
        <button
          type="button"
          onClick={handleZoomIn}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#554B50] hover:bg-[#FFF9F5] transition-colors cursor-pointer"
          aria-label="Perbesar peta"
          title="Perbesar peta"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#554B50] hover:bg-[#FFF9F5] transition-colors cursor-pointer"
          aria-label="Perkecil peta"
          title="Perkecil peta"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetCenter}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#554B50] hover:bg-[#FFF9F5] transition-colors cursor-pointer"
          aria-label="Pusatkan ke Pangkalpinang"
          title="Pusatkan ke Pangkalpinang"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-3 bg-[#FFFFFF]/95 px-3 py-2 rounded-xl border border-[#EFE5EA] text-xs text-[#554B50] shadow-sm">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#6AA873]" />
          <span>Layak</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D9824C]" />
          <span>Kurang Layak</span>
        </span>
      </div>
    </div>
  );
};
