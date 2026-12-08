import { useCallback, useEffect, useState } from 'react';
import { UserAuthModal } from './components/UserAuthModal';
import { UserProfileModal } from './components/UserProfileModal';
import { MainLayout } from './layouts/MainLayout';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AoiDeliveryPage } from './pages/AoiDeliveryPage';
import { ComparePage } from './pages/ComparePage';
import { HomePage } from './pages/HomePage';
import { MapPage } from './pages/MapPage';
import { ShopDetailPage } from './pages/ShopDetailPage';
import { ShopListPage } from './pages/ShopListPage';
import { api } from './services/api';
import type { AppPage, AuthUser, DashboardStats, PetShop } from './types';

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [selectedShopId, setSelectedShopId] = useState<number>(1);
  const [compareIds, setCompareIds] = useState<number[]>([]);

  const [shops, setShops] = useState<PetShop[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Auth tokens stored strictly in React memory (no localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AuthUser | null>(null);

  const [visitorToken, setVisitorToken] = useState<string | null>(null);
  const [visitorUser, setVisitorUser] = useState<AuthUser | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [userAuthOpen, setUserAuthOpen] = useState(false);
  const [userProfileOpen, setUserProfileOpen] = useState(false);

  const fetchPublicData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [shopsData, statsData] = await Promise.all([
        api.getShops(),
        api.getDashboardStats(),
      ]);
      setShops(shopsData);
      setStats(statsData);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Gagal terhubung ke server AOI PAWS.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  const fetchFavorites = useCallback(async (token: string | null) => {
    if (!token) {
      setFavoriteIds([]);
      return;
    }
    try {
      const favShops = await api.getFavorites(token);
      setFavoriteIds(favShops.map((s) => s.shop_id));
    } catch {
      setFavoriteIds([]);
    }
  }, []);

  useEffect(() => {
    fetchFavorites(visitorToken);
  }, [visitorToken, fetchFavorites]);

  const navigate = (page: AppPage) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectShop = (shopId: number) => {
    setSelectedShopId(shopId);
    setCurrentPage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompare = (shopId: number) => {
    setCompareIds((prev) => {
      if (prev.includes(shopId)) {
        return prev.filter((id) => id !== shopId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), shopId];
      }
      return [...prev, shopId];
    });
  };

  const handleToggleFavorite = async (shopId: number) => {
    if (!visitorToken || !visitorUser) {
      setUserAuthOpen(true);
      return;
    }
    try {
      if (favoriteIds.includes(shopId)) {
        await api.removeFavorite(shopId, visitorToken);
        setFavoriteIds((prev) => prev.filter((id) => id !== shopId));
      } else {
        await api.addFavorite(shopId, visitorToken);
        setFavoriteIds((prev) => [...prev, shopId]);
      }
    } catch {
      // Ignore transient error silently or refresh
      fetchFavorites(visitorToken);
    }
  };

  return (
    <MainLayout currentPage={currentPage} onNavigate={navigate} adminUser={adminUser}>
      {loadError && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="p-4 rounded-xl bg-[#F8D8B8]/50 border border-[#F8D8B8] text-sm text-[#7A3E1D] flex items-center justify-between gap-4">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={fetchPublicData}
              className="px-3 py-1.5 rounded-lg bg-[#554B50] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      )}

      {currentPage === 'home' && (
        <HomePage
          stats={stats}
          shops={shops}
          loading={loading}
          visitorUser={visitorUser}
          onOpenUserAuth={() => setUserAuthOpen(true)}
          onOpenUserProfile={() => setUserProfileOpen(true)}
          onLogoutUser={() => {
            setVisitorToken(null);
            setVisitorUser(null);
            setFavoriteIds([]);
          }}
          onNavigate={navigate}
          onSelectShop={handleSelectShop}
        />
      )}

      {currentPage === 'shops' && (
        <ShopListPage
          shops={shops}
          loading={loading}
          visitorUser={visitorUser}
          favoriteIds={favoriteIds}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onToggleFavorite={handleToggleFavorite}
          onOpenUserAuth={() => setUserAuthOpen(true)}
          onOpenUserProfile={() => setUserProfileOpen(true)}
          onLogoutUser={() => {
            setVisitorToken(null);
            setVisitorUser(null);
            setFavoriteIds([]);
          }}
          onSelectShop={handleSelectShop}
          onNavigate={navigate}
        />
      )}

      {currentPage === 'map' && <MapPage shops={shops} onSelectShop={handleSelectShop} />}

      {currentPage === 'detail' && (
        <ShopDetailPage
          shopId={selectedShopId}
          favoriteIds={favoriteIds}
          onToggleFavorite={handleToggleFavorite}
          onBack={() => navigate('shops')}
        />
      )}

      {currentPage === 'compare' && (
        <ComparePage
          shops={shops}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onSelectShop={handleSelectShop}
        />
      )}

      {currentPage === 'delivery' && (
        <AoiDeliveryPage
          shops={shops}
          visitorUser={visitorUser}
          onOpenUserAuth={() => setUserAuthOpen(true)}
          onOpenUserProfile={() => setUserProfileOpen(true)}
        />
      )}

      {currentPage === 'about' && <AboutPage onNavigate={navigate} />}

      {currentPage === 'admin-login' && (
        <AdminLoginPage
          onSuccess={(token, user) => {
            setAdminToken(token);
            setAdminUser(user);
            navigate('admin');
          }}
          onCancel={() => navigate('home')}
        />
      )}

      {currentPage === 'admin' &&
        (adminToken && adminUser ? (
          <AdminDashboardPage
            adminUser={adminUser}
            token={adminToken}
            onLogout={() => {
              setAdminToken(null);
              setAdminUser(null);
              navigate('home');
            }}
            onDataChanged={fetchPublicData}
          />
        ) : (
          <AdminLoginPage
            onSuccess={(token, user) => {
              setAdminToken(token);
              setAdminUser(user);
              navigate('admin');
            }}
            onCancel={() => navigate('home')}
          />
        ))}

      <UserAuthModal
        isOpen={userAuthOpen}
        onClose={() => setUserAuthOpen(false)}
        onSuccess={(token, user) => {
          setVisitorToken(token);
          setVisitorUser(user);
        }}
      />

      <UserProfileModal
        isOpen={userProfileOpen}
        user={visitorUser}
        token={visitorToken}
        onClose={() => setUserProfileOpen(false)}
        onUpdated={(token, user) => {
          setVisitorToken(token);
          setVisitorUser(user);
        }}
      />
    </MainLayout>
  );
}
