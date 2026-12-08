import React, { useState } from 'react';
import { Menu, PawPrint, X } from 'lucide-react';
import type { AppPage, AuthUser } from '../types';

interface NavbarProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  adminUser: AuthUser | null;
}

const NAV_ITEMS: Array<{ id: AppPage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'shops', label: 'Explore Pet Shops' },
  { id: 'map', label: 'Pet Shop Map' },
  { id: 'compare', label: 'Compare' },
  { id: 'delivery', label: 'Aoi Go!' },
  { id: 'about', label: 'About' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, adminUser }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#EFE5EA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-[#554B50] font-display font-extrabold text-xl tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#554B50]"
        >
          <span className="w-8 h-8 rounded-xl bg-[#F6C9DC] flex items-center justify-center text-[#554B50]">
            <PawPrint className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>AOI PAWS</span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#6F6369]" aria-label="Navigasi Utama">
          {NAV_ITEMS.map((item) => {
            const active =
              currentPage === item.id || (item.id === 'shops' && currentPage === 'detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#554B50] ${
                  active
                    ? 'text-[#554B50] font-semibold'
                    : 'text-[#6F6369] hover:text-[#554B50]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-0.5 bg-[#554B50] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(adminUser ? 'admin' : 'admin-login')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold rounded-xl bg-[#554B50] text-[#FFFFFF] hover:bg-[#3F373B] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#554B50]"
          >
            {adminUser ? 'Dashboard Admin' : 'Login Admin'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2.5 rounded-xl text-[#554B50] hover:bg-[#FFF9F5] border border-[#EFE5EA] cursor-pointer"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#EFE5EA] bg-[#FFFFFF] px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#FFF9F5] text-[#554B50] font-semibold'
                    : 'text-[#6F6369] hover:bg-[#FFF9F5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav(adminUser ? 'admin' : 'admin-login')}
            className="w-full text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#554B50] text-[#FFFFFF]"
          >
            {adminUser ? 'Dashboard Admin' : 'Login Admin'}
          </button>
        </div>
      )}
    </header>
  );
};
