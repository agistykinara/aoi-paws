import React from 'react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import type { AppPage, AuthUser } from '../types';

interface MainLayoutProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  adminUser: AuthUser | null;
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  currentPage,
  onNavigate,
  adminUser,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#554B50]">
      <Navbar currentPage={currentPage} onNavigate={onNavigate} adminUser={adminUser} />
      <main className="flex-1">{children}</main>
      <Footer onNavigate={onNavigate} />
    </div>
  );
};
