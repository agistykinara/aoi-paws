import React from 'react';
import { MapPin, PawPrint } from 'lucide-react';
import type { AppPage } from '../types';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-[#FFF9F5] border-t border-[#EFE5EA] text-[#554B50]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#F6C9DC] flex items-center justify-center text-[#554B50]">
                <PawPrint className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-display font-extrabold text-lg tracking-tight">AOI PAWS</span>
            </div>
            <p className="text-sm text-[#6F6369] leading-relaxed max-w-sm">
              Sistem Informasi Geospasial Pemetaan dan Penilaian Kelayakan Pet Shop di Kota
              Pangkalpinang, Provinsi Kepulauan Bangka Belitung.
            </p>
            <p className="text-xs font-medium text-[#7B6E75]">
              Find the Best Care for Your Furry Friends.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-display font-semibold text-sm text-[#554B50]">Navigasi</h3>
            <ul className="space-y-2 text-sm text-[#6F6369]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#554B50] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shops')}
                  className="hover:text-[#554B50] transition-colors cursor-pointer"
                >
                  Explore Pet Shops
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="hover:text-[#554B50] transition-colors cursor-pointer"
                >
                  Pet Shop Map
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('compare')}
                  className="hover:text-[#554B50] transition-colors cursor-pointer"
                >
                  Bandingkan Pet Shop
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('delivery')}
                  className="hover:text-[#554B50] transition-colors cursor-pointer"
                >
                  Aoi Go!
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#554B50] transition-colors cursor-pointer"
                >
                  About Us &amp; Pengaduan
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-display font-semibold text-sm text-[#554B50]">
              Wilayah &amp; Layanan CS
            </h3>
            <div className="flex items-start gap-2 text-sm text-[#6F6369]">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#554B50]" aria-hidden="true" />
              <span>Kota Pangkalpinang, Provinsi Kepulauan Bangka Belitung</span>
            </div>
            <p className="text-xs text-[#6F6369] leading-relaxed">
              Email Pengaduan:{' '}
              <a
                href="mailto:pengaduan@aoipaws.id"
                className="font-semibold text-[#554B50] underline decoration-[#E5D8DE] hover:decoration-[#554B50]"
              >
                pengaduan@aoipaws.id
              </a>{' '}
              · Umum: <span className="font-medium text-[#554B50]">hello@aoipaws.id</span>
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#EFE5EA] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7B6E75]">
          <p>&copy; {new Date().getFullYear()} AOI PAWS — Kota Pangkalpinang.</p>
          <button
            type="button"
            onClick={() => onNavigate('admin-login')}
            className="hover:text-[#554B50] transition-colors cursor-pointer"
          >
            Portal Pengelola Admin
          </button>
        </div>
      </div>
    </footer>
  );
};
