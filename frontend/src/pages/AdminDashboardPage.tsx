import {
  ClipboardCheck,
  Database,
  Download,
  FileArchive,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Send,
  Star,
  Store,
  Trash2,
  Truck,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { EligibilityTag } from '../components/EligibilityTag';
import { PetShopMap } from '../components/PetShopMap';
import { api } from '../services/api';
import type {
  AssessmentItem,
  AuthUser,
  DashboardStats,
  DeliveryThread,
  PetShop,
  ReviewItem,
  ServiceItem,
} from '../types';

type AdminTab = 'overview' | 'shops' | 'services' | 'reviews' | 'assessments' | 'delivery';

interface AdminDashboardPageProps {
  adminUser: AuthUser;
  token: string;
  onLogout: () => void;
  onDataChanged: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  adminUser,
  token,
  onLogout,
  onDataChanged,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [shops, setShops] = useState<PetShop[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [deliveryChats, setDeliveryChats] = useState<DeliveryThread[]>([]);
  const [selectedThreadId, setSelectedThreadId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Shop Form State
  const [editingShopId, setEditingShopId] = useState<number | null>(null);
  const [showShopForm, setShowShopForm] = useState(false);
  const [shopForm, setShopForm] = useState({
    shop_name: '',
    address: '',
    phone: '',
    description: '',
    latitude: '-2.125000',
    longitude: '106.115000',
  });

  // Service Form State
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    shop_id: '',
    service_name: '',
    category: 'produk' as 'produk' | 'layanan',
    description: '',
  });

  // Review Form State
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewFilterShopId, setReviewFilterShopId] = useState<string>('all');
  const [reviewForm, setReviewForm] = useState({
    shop_id: '',
    rating: '5',
    comment: '',
  });

  // Assessment Form State
  const [editingAssessmentId, setEditingAssessmentId] = useState<number | null>(null);
  const [showAssessmentForm, setShowAssessmentForm] = useState(false);
  const [assessmentForm, setAssessmentForm] = useState({
    shop_id: '',
    cleanliness: '4',
    facilities: '4',
    products: '4',
    service_quality: '4',
    total_score: '16',
    eligibility: 'Layak' as 'Layak' | 'Kurang Layak',
    assessment_date: new Date().toISOString().slice(0, 10),
  });
  const [downloadingKey, setDownloadingKey] = useState<'zip' | 'complete-sql' | 'base-sql' | null>(
    null
  );

  const handleDownloadDatabaseFile = async (fileKey: 'zip' | 'complete-sql' | 'base-sql') => {
    setFeedback(null);
    setDownloadingKey(fileKey);
    try {
      const { blob, filename } = await api.downloadAdminFile(fileKey, token);
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(objectUrl);
      setFeedback({ type: 'success', text: `File ${filename} berhasil diunduh.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengunduh file database.',
      });
    } finally {
      setDownloadingKey(null);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, shopsRes, servicesRes, reviewsRes, assessmentsRes, chatsRes] = await Promise.all([
        api.getDashboardStats(),
        api.getShops(),
        api.getServices(),
        api.getReviews(),
        api.getAssessments(),
        api.listDeliveryChats(token),
      ]);
      setStats(statsRes);
      setShops(shopsRes);
      setServices(servicesRes);
      setReviews(reviewsRes);
      setAssessments(assessmentsRes);
      setDeliveryChats(chatsRes);
      if (chatsRes.length > 0 && !selectedThreadId) {
        setSelectedThreadId(chatsRes[0].thread_id);
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memuat data dashboard admin.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const notify = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    if (type === 'success') {
      onDataChanged();
      loadAllData();
    }
  };

  // --- SHOP HANDLERS ---
  const openCreateShop = () => {
    setEditingShopId(null);
    setShopForm({
      shop_name: '',
      address: '',
      phone: '',
      description: '',
      latitude: '-2.125000',
      longitude: '106.115000',
    });
    setShowShopForm(true);
  };

  const openEditShop = (shop: PetShop) => {
    setEditingShopId(shop.shop_id);
    setShopForm({
      shop_name: shop.shop_name,
      address: shop.address,
      phone: shop.phone || '',
      description: shop.description || '',
      latitude: String(shop.latitude),
      longitude: String(shop.longitude),
    });
    setShowShopForm(true);
  };

  const handleSaveShop = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        shop_name: shopForm.shop_name,
        address: shopForm.address,
        phone: shopForm.phone.trim() || null,
        description: shopForm.description.trim() || null,
        latitude: Number(shopForm.latitude),
        longitude: Number(shopForm.longitude),
      };
      if (editingShopId) {
        await api.updateShop(editingShopId, payload, token);
        notify('success', 'Data pet shop berhasil diperbarui.');
      } else {
        await api.createShop(payload, token);
        notify('success', 'Data pet shop baru berhasil ditambahkan.');
      }
      setShowShopForm(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menyimpan pet shop.');
    }
  };

  const handleDeleteShop = async (shopId: number) => {
    try {
      await api.deleteShop(shopId, token);
      notify('success', 'Data pet shop berhasil dihapus.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menghapus pet shop.');
    }
  };

  // --- SERVICE HANDLERS ---
  const openCreateService = () => {
    setEditingServiceId(null);
    setServiceForm({
      shop_id: shops[0] ? String(shops[0].shop_id) : '',
      service_name: '',
      category: 'produk',
      description: '',
    });
    setShowServiceForm(true);
  };

  const openEditService = (srv: ServiceItem) => {
    setEditingServiceId(srv.service_id);
    setServiceForm({
      shop_id: String(srv.shop_id),
      service_name: srv.service_name,
      category: srv.category,
      description: srv.description || '',
    });
    setShowServiceForm(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        shop_id: Number(serviceForm.shop_id),
        service_name: serviceForm.service_name,
        category: serviceForm.category,
        description: serviceForm.description.trim() || null,
      };
      if (editingServiceId) {
        await api.updateService(editingServiceId, payload, token);
        notify('success', 'Produk/layanan berhasil diperbarui.');
      } else {
        await api.createService(payload, token);
        notify('success', 'Produk/layanan berhasil ditambahkan.');
      }
      setShowServiceForm(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menyimpan produk/layanan.');
    }
  };

  const handleDeleteService = async (serviceId: number) => {
    try {
      await api.deleteService(serviceId, token);
      notify('success', 'Produk/layanan berhasil dihapus.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menghapus produk/layanan.');
    }
  };

  // --- REVIEW HANDLERS ---
  const openCreateReview = () => {
    setEditingReviewId(null);
    setReviewForm({
      shop_id: shops[0] ? String(shops[0].shop_id) : '',
      rating: '5',
      comment: '',
    });
    setShowReviewForm(true);
  };

  const openEditReview = (rev: ReviewItem) => {
    setEditingReviewId(rev.review_id);
    setReviewForm({
      shop_id: String(rev.shop_id),
      rating: String(rev.rating),
      comment: rev.comment || '',
    });
    setShowReviewForm(true);
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        shop_id: Number(reviewForm.shop_id),
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment.trim() || null,
      };
      if (editingReviewId) {
        await api.updateReview(editingReviewId, payload, token);
        notify('success', 'Ulasan berhasil diperbarui.');
      } else {
        await api.createReview(payload, token);
        notify('success', 'Ulasan berhasil ditambahkan.');
      }
      setShowReviewForm(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menyimpan ulasan.');
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    try {
      await api.deleteReview(reviewId, token);
      notify('success', 'Ulasan berhasil dihapus.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menghapus ulasan.');
    }
  };

  // --- ASSESSMENT HANDLERS ---
  const updateAssessmentScores = (field: 'cleanliness' | 'facilities' | 'products' | 'service_quality', value: string) => {
    const next = { ...assessmentForm, [field]: value };
    const total =
      Number(next.cleanliness || 0) +
      Number(next.facilities || 0) +
      Number(next.products || 0) +
      Number(next.service_quality || 0);
    next.total_score = String(total);
    next.eligibility = total >= 14 ? 'Layak' : 'Kurang Layak';
    setAssessmentForm(next);
  };

  const openCreateAssessment = () => {
    setEditingAssessmentId(null);
    setAssessmentForm({
      shop_id: shops[0] ? String(shops[0].shop_id) : '',
      cleanliness: '4',
      facilities: '4',
      products: '4',
      service_quality: '4',
      total_score: '16',
      eligibility: 'Layak',
      assessment_date: new Date().toISOString().slice(0, 10),
    });
    setShowAssessmentForm(true);
  };

  const openEditAssessment = (a: AssessmentItem) => {
    setEditingAssessmentId(a.assessment_id);
    setAssessmentForm({
      shop_id: String(a.shop_id),
      cleanliness: String(a.cleanliness),
      facilities: String(a.facilities),
      products: String(a.products),
      service_quality: String(a.service_quality),
      total_score: String(a.total_score),
      eligibility: a.eligibility,
      assessment_date: a.assessment_date || new Date().toISOString().slice(0, 10),
    });
    setShowAssessmentForm(true);
  };

  const handleSaveAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        shop_id: Number(assessmentForm.shop_id),
        cleanliness: Number(assessmentForm.cleanliness),
        facilities: Number(assessmentForm.facilities),
        products: Number(assessmentForm.products),
        service_quality: Number(assessmentForm.service_quality),
        total_score: Number(assessmentForm.total_score),
        eligibility: assessmentForm.eligibility,
        assessment_date: assessmentForm.assessment_date,
      };
      if (editingAssessmentId) {
        await api.updateAssessment(editingAssessmentId, payload, token);
        notify('success', 'Data penilaian kelayakan berhasil diperbarui.');
      } else {
        await api.createAssessment(payload, token);
        notify('success', 'Data penilaian kelayakan berhasil ditambahkan.');
      }
      setShowAssessmentForm(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menyimpan penilaian.');
    }
  };

  const handleDeleteAssessment = async (assessmentId: number) => {
    try {
      await api.deleteAssessment(assessmentId, token);
      notify('success', 'Data penilaian berhasil dihapus.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal menghapus penilaian.');
    }
  };

  const filteredReviews =
    reviewFilterShopId === 'all'
      ? reviews
      : reviews.filter((r) => r.shop_id === Number(reviewFilterShopId));

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThreadId || !replyText.trim()) return;
    try {
      const updated = await api.sendAdminDeliveryReply(selectedThreadId, replyText, token);
      setDeliveryChats((prev) =>
        prev.map((t) => (t.thread_id === updated.thread_id ? updated : t))
      );
      setReplyText('');
      setFeedback({ type: 'success', text: 'Balasan chat berhasil dikirim ke pengunjung.' });
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal mengirim balasan.');
    }
  };

  const handleChangeDeliveryStatus = async (
    threadId: number,
    status: 'Menunggu' | 'Diproses' | 'Selesai'
  ) => {
    try {
      const updated = await api.updateDeliveryChatStatus(threadId, status, token);
      setDeliveryChats((prev) =>
        prev.map((t) => (t.thread_id === updated.thread_id ? updated : t))
      );
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal memperbarui status.');
    }
  };

  const activeDeliveryThread =
    deliveryChats.find((t) => t.thread_id === selectedThreadId) || deliveryChats[0] || null;

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Ringkasan', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'shops', label: 'Kelola Pet Shop', icon: <Store className="w-4 h-4" /> },
    { id: 'services', label: 'Produk & Layanan', icon: <Package className="w-4 h-4" /> },
    { id: 'reviews', label: 'Kelola Ulasan', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'assessments', label: 'Kelola Penilaian', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'delivery', label: 'Aoi Go! & Chat', icon: <Truck className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-4 space-y-5">
          <div className="px-2 pb-3 border-b border-[#EFE5EA]">
            <div className="text-xs font-semibold text-[#7B6E75]">Administrator</div>
            <div className="font-display font-bold text-base text-[#554B50] truncate">
              {adminUser.username}
            </div>
            <div className="text-xs text-[#6F6369] truncate">{adminUser.email}</div>
          </div>

          <nav className="space-y-1" aria-label="Menu Admin">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setFeedback(null);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#554B50] text-[#FFFFFF]'
                      : 'text-[#554B50] hover:bg-[#F6C9DC]/35'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA] text-sm font-semibold text-[#7A3E1D] hover:bg-[#F8D8B8]/40 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Admin</span>
          </button>
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {feedback && (
            <div
              className={`px-4 py-3 rounded-xl border text-sm ${
                feedback.type === 'success'
                  ? 'bg-[#D8EBD9]/55 border-[#D8EBD9] text-[#234E28]'
                  : 'bg-[#F8D8B8]/55 border-[#F8D8B8] text-[#7A3E1D]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display font-bold text-2xl text-[#554B50]">
                  Dashboard Statistik AOI PAWS
                </h1>
                <p className="text-sm text-[#6F6369]">
                  Ringkasan data pet shop, produk, layanan, ulasan, dan penilaian kelayakan di Kota
                  Pangkalpinang.
                </p>
              </div>

              {loading || !stats ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="h-24 rounded-2xl bg-[#FFF9F5] animate-pulse" />
                  ))}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5">
                      <div className="text-xs text-[#6F6369]">Total Pet Shop</div>
                      <div className="mt-1 font-display font-bold text-2xl text-[#554B50] font-mono-num">
                        {stats.totalShops}
                      </div>
                    </div>
                    <div className="bg-[#D8EBD9]/40 rounded-2xl border border-[#D8EBD9] p-5">
                      <div className="text-xs text-[#234E28]">Pet Shop Layak</div>
                      <div className="mt-1 font-display font-bold text-2xl text-[#234E28] font-mono-num">
                        {stats.eligibleCount}
                      </div>
                    </div>
                    <div className="bg-[#F8D8B8]/40 rounded-2xl border border-[#F8D8B8] p-5">
                      <div className="text-xs text-[#7A3E1D]">Pet Shop Kurang Layak</div>
                      <div className="mt-1 font-display font-bold text-2xl text-[#7A3E1D] font-mono-num">
                        {stats.lessEligibleCount}
                      </div>
                    </div>
                    <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5">
                      <div className="text-xs text-[#6F6369]">Jumlah Produk &amp; Layanan</div>
                      <div className="mt-1 font-display font-bold text-2xl text-[#554B50] font-mono-num">
                        {stats.totalServices}
                      </div>
                    </div>
                    <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5">
                      <div className="text-xs text-[#6F6369]">Jumlah Ulasan</div>
                      <div className="mt-1 font-display font-bold text-2xl text-[#554B50] font-mono-num">
                        {stats.totalReviews}
                      </div>
                    </div>
                    <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5">
                      <div className="text-xs text-[#6F6369]">Rata-rata Rating</div>
                      <div className="mt-1 font-display font-bold text-2xl text-[#554B50] font-mono-num">
                        {stats.averageRating.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* Unduh File Database & Arsip ZIP */}
                  <section className="bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display font-bold text-lg text-[#554B50]">
                          Unduh File Database SQL &amp; ZIP
                        </h2>
                        <p className="text-xs text-[#6F6369]">
                          Unduh arsip ZIP atau berkas SQL basis data{' '}
                          <span className="font-mono-num font-semibold">
                            petshop_pangkalpinang_30424110811
                          </span>{' '}
                          langsung dari panel admin.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <button
                        type="button"
                        disabled={downloadingKey !== null}
                        onClick={() => handleDownloadDatabaseFile('zip')}
                        className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#554B50] text-[#FFFFFF] text-left hover:bg-[#3F373B] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold flex items-center gap-1.5">
                            <FileArchive className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>Paket Lengkap (.ZIP)</span>
                          </div>
                          <div className="text-[11px] opacity-85 truncate font-mono-num mt-0.5">
                            aoi_paws_sql.zip
                          </div>
                        </div>
                        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        disabled={downloadingKey !== null}
                        onClick={() => handleDownloadDatabaseFile('complete-sql')}
                        className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#C9E7F8]/55 border border-[#B5DAEF] text-[#1E4D6B] text-left hover:bg-[#C9E7F8]/80 disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold flex items-center gap-1.5">
                            <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>SQL Lengkap (.SQL)</span>
                          </div>
                          <div className="text-[11px] opacity-85 truncate font-mono-num mt-0.5">
                            aoi_paws_complete.sql
                          </div>
                        </div>
                        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        disabled={downloadingKey !== null}
                        onClick={() => handleDownloadDatabaseFile('base-sql')}
                        className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA] text-[#554B50] text-left hover:bg-[#F6C9DC]/30 disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold flex items-center gap-1.5">
                            <Database className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>SQL Dasar (.SQL)</span>
                          </div>
                          <div className="text-[11px] text-[#6F6369] truncate font-mono-num mt-0.5">
                            petshop.sql
                          </div>
                        </div>
                        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </section>

                  {/* Grafik Penilaian Kelayakan */}
                  <section className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-6 space-y-4">
                    <div>
                      <h2 className="font-display font-bold text-lg text-[#554B50]">
                        Grafik Penilaian Kelayakan Pet Shop
                      </h2>
                      <p className="text-xs text-[#6F6369]">
                        Perbandingan total skor (maksimal 20) dari setiap penilaian pet shop.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {assessments.map((a) => {
                        const pct = Math.min(100, (Number(a.total_score) / 20) * 100);
                        return (
                          <div key={a.assessment_id} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-3 text-sm">
                              <span className="font-medium text-[#554B50] truncate">
                                {a.shop_name || `Pet Shop #${a.shop_id}`}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-mono-num text-xs font-semibold text-[#554B50]">
                                  {Number(a.total_score).toFixed(0)} / 20
                                </span>
                                <EligibilityTag eligibility={a.eligibility} />
                              </div>
                            </div>
                            <div className="w-full h-3 rounded-full bg-[#F4EEF1] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  a.eligibility === 'Layak' ? 'bg-[#6AA873]' : 'bg-[#D9824C]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* Daftar Pet Shop Terbaru */}
                  <section className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] overflow-hidden">
                    <div className="p-5 border-b border-[#EFE5EA]">
                      <h2 className="font-display font-bold text-lg text-[#554B50]">
                        Daftar Pet Shop Terbaru
                      </h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead className="bg-[#FFF9F5] border-b border-[#EFE5EA] text-xs text-[#6F6369]">
                          <tr>
                            <th className="p-3.5 font-semibold">Nama Pet Shop</th>
                            <th className="p-3.5 font-semibold">Telepon</th>
                            <th className="p-3.5 font-semibold text-right">Rating</th>
                            <th className="p-3.5 font-semibold text-right">Skor</th>
                            <th className="p-3.5 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F4EEF1]">
                          {stats.latestShops.map((s) => (
                            <tr key={s.shop_id} className="hover:bg-[#FFF9F5]/60">
                              <td className="p-3.5 font-semibold text-[#554B50]">{s.shop_name}</td>
                              <td className="p-3.5 font-mono-num text-xs text-[#6F6369]">
                                {s.phone || 'Informasi belum tersedia'}
                              </td>
                              <td className="p-3.5 font-mono-num text-right">
                                {s.avg_rating !== null ? s.avg_rating.toFixed(1) : '—'}
                              </td>
                              <td className="p-3.5 font-mono-num text-right">
                                {s.total_score !== null ? s.total_score.toFixed(0) : '—'}
                              </td>
                              <td className="p-3.5">
                                <EligibilityTag eligibility={s.eligibility} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}
            </div>
          )}

          {/* SHOPS CRUD TAB */}
          {activeTab === 'shops' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#554B50]">
                    Kelola Data Pet Shop
                  </h1>
                  <p className="text-sm text-[#6F6369]">
                    Tambah, ubah, atau hapus informasi lokasi dan koordinat pet shop.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateShop}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold hover:bg-[#3F373B] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Pet Shop</span>
                </button>
              </div>

              {showShopForm && (
                <form
                  onSubmit={handleSaveShop}
                  className="bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-5 space-y-4"
                >
                  <div className="font-display font-bold text-base text-[#554B50]">
                    {editingShopId ? 'Edit Data Pet Shop' : 'Tambah Pet Shop Baru'}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Nama Usaha
                      </label>
                      <input
                        type="text"
                        required
                        value={shopForm.shop_name}
                        onChange={(e) => setShopForm({ ...shopForm, shop_name: e.target.value })}
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Nomor Telepon
                      </label>
                      <input
                        type="text"
                        value={shopForm.phone}
                        onChange={(e) => setShopForm({ ...shopForm, phone: e.target.value })}
                        placeholder="08xx-xxxx-xxxx"
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#554B50] mb-1">
                      Alamat Lengkap
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={shopForm.address}
                      onChange={(e) => setShopForm({ ...shopForm, address: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#554B50] mb-1">
                      Deskripsi Pet Shop
                    </label>
                    <textarea
                      rows={2}
                      value={shopForm.description}
                      onChange={(e) => setShopForm({ ...shopForm, description: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={shopForm.latitude}
                        onChange={(e) => setShopForm({ ...shopForm, latitude: e.target.value })}
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={shopForm.longitude}
                        onChange={(e) => setShopForm({ ...shopForm, longitude: e.target.value })}
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-xs text-[#6F6369]">
                      Klik titik pada peta Pangkalpinang untuk memilih koordinat geografis secara
                      langsung:
                    </div>
                    <PetShopMap
                      shops={shops}
                      heightClass="h-[240px]"
                      interactivePicker
                      pickedCoords={{
                        latitude: Number(shopForm.latitude),
                        longitude: Number(shopForm.longitude),
                      }}
                      onPickCoords={(coords) =>
                        setShopForm({
                          ...shopForm,
                          latitude: String(coords.latitude),
                          longitude: String(coords.longitude),
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowShopForm(false)}
                      className="px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
                    >
                      Simpan Data
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse min-w-[680px]">
                  <thead className="bg-[#FFF9F5] border-b border-[#EFE5EA] text-xs text-[#6F6369]">
                    <tr>
                      <th className="p-3.5 font-semibold">ID</th>
                      <th className="p-3.5 font-semibold">Nama Pet Shop</th>
                      <th className="p-3.5 font-semibold">Alamat &amp; Telepon</th>
                      <th className="p-3.5 font-semibold">Koordinat</th>
                      <th className="p-3.5 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4EEF1]">
                    {shops.map((shop) => (
                      <tr key={shop.shop_id}>
                        <td className="p-3.5 font-mono-num text-xs">{shop.shop_id}</td>
                        <td className="p-3.5 font-semibold text-[#554B50]">{shop.shop_name}</td>
                        <td className="p-3.5 text-xs text-[#6F6369] max-w-xs">
                          <div className="line-clamp-2">{shop.address}</div>
                          <div className="mt-0.5 font-mono-num text-[#554B50]">
                            {shop.phone || 'Informasi belum tersedia'}
                          </div>
                        </td>
                        <td className="p-3.5 font-mono-num text-xs text-[#6F6369]">
                          {shop.latitude.toFixed(5)}, {shop.longitude.toFixed(5)}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditShop(shop)}
                            className="p-2 rounded-lg text-[#554B50] hover:bg-[#FFF9F5] cursor-pointer"
                            title="Edit pet shop"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteShop(shop.shop_id)}
                            className="p-2 rounded-lg text-[#7A3E1D] hover:bg-[#F8D8B8]/40 cursor-pointer"
                            title="Hapus pet shop"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SERVICES CRUD TAB */}
          {activeTab === 'services' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#554B50]">
                    Kelola Produk dan Layanan
                  </h1>
                  <p className="text-sm text-[#6F6369]">
                    Kelola daftar produk dan layanan dengan kategori produk atau layanan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateService}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold hover:bg-[#3F373B] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Produk / Layanan</span>
                </button>
              </div>

              {showServiceForm && (
                <form
                  onSubmit={handleSaveService}
                  className="bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-5 space-y-4"
                >
                  <div className="font-display font-bold text-base text-[#554B50]">
                    {editingServiceId ? 'Edit Produk / Layanan' : 'Tambah Produk / Layanan Baru'}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Pet Shop
                      </label>
                      <select
                        required
                        value={serviceForm.shop_id}
                        onChange={(e) => setServiceForm({ ...serviceForm, shop_id: e.target.value })}
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      >
                        {shops.map((s) => (
                          <option key={s.shop_id} value={s.shop_id}>
                            {s.shop_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Nama Produk / Layanan
                      </label>
                      <input
                        type="text"
                        required
                        value={serviceForm.service_name}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, service_name: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Kategori
                      </label>
                      <select
                        value={serviceForm.category}
                        onChange={(e) =>
                          setServiceForm({
                            ...serviceForm,
                            category: e.target.value as 'produk' | 'layanan',
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      >
                        <option value="produk">produk</option>
                        <option value="layanan">layanan</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#554B50] mb-1">
                      Deskripsi
                    </label>
                    <textarea
                      rows={2}
                      value={serviceForm.description}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, description: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowServiceForm(false)}
                      className="px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse min-w-[640px]">
                  <thead className="bg-[#FFF9F5] border-b border-[#EFE5EA] text-xs text-[#6F6369]">
                    <tr>
                      <th className="p-3.5 font-semibold">Pet Shop</th>
                      <th className="p-3.5 font-semibold">Nama Item</th>
                      <th className="p-3.5 font-semibold">Kategori</th>
                      <th className="p-3.5 font-semibold">Deskripsi</th>
                      <th className="p-3.5 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4EEF1]">
                    {services.map((srv) => (
                      <tr key={srv.service_id}>
                        <td className="p-3.5 text-xs font-semibold text-[#554B50]">
                          {srv.shop_name || `#${srv.shop_id}`}
                        </td>
                        <td className="p-3.5 font-medium text-[#554B50]">{srv.service_name}</td>
                        <td className="p-3.5 text-xs">
                          <span
                            className={`px-2 py-0.5 rounded-md font-semibold ${
                              srv.category === 'produk'
                                ? 'bg-[#F6C9DC]/50 text-[#7E3050]'
                                : 'bg-[#C9E7F8]/60 text-[#1E4D6B]'
                            }`}
                          >
                            {srv.category}
                          </span>
                        </td>
                        <td className="p-3.5 text-xs text-[#6F6369]">
                          {srv.description || 'Informasi belum tersedia'}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditService(srv)}
                            className="p-2 rounded-lg text-[#554B50] hover:bg-[#FFF9F5] cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteService(srv.service_id)}
                            className="p-2 rounded-lg text-[#7A3E1D] hover:bg-[#F8D8B8]/40 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REVIEWS CRUD TAB */}
          {activeTab === 'reviews' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#554B50]">
                    Kelola Ulasan &amp; Rating
                  </h1>
                  <p className="text-sm text-[#6F6369]">
                    Tinjau, perbarui, atau kelola ulasan pengunjung berdasarkan pet shop.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={reviewFilterShopId}
                    onChange={(e) => setReviewFilterShopId(e.target.value)}
                    aria-label="Filter ulasan berdasarkan pet shop"
                    className="px-3 py-2 text-xs rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] text-[#554B50]"
                  >
                    <option value="all">Semua Pet Shop</option>
                    {shops.map((s) => (
                      <option key={s.shop_id} value={s.shop_id}>
                        {s.shop_name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={openCreateReview}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold hover:bg-[#3F373B] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tambah Ulasan</span>
                  </button>
                </div>
              </div>

              {showReviewForm && (
                <form
                  onSubmit={handleSaveReview}
                  className="bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-5 space-y-4"
                >
                  <div className="font-display font-bold text-base text-[#554B50]">
                    {editingReviewId ? 'Edit Ulasan' : 'Tambah Ulasan Baru'}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Pet Shop
                      </label>
                      <select
                        required
                        value={reviewForm.shop_id}
                        onChange={(e) => setReviewForm({ ...reviewForm, shop_id: e.target.value })}
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      >
                        {shops.map((s) => (
                          <option key={s.shop_id} value={s.shop_id}>
                            {s.shop_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Rating (1 - 5)
                      </label>
                      <select
                        value={reviewForm.rating}
                        onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#554B50] mb-1">
                      Komentar Ulasan
                    </label>
                    <textarea
                      rows={3}
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                      className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
                      className="px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
                    >
                      Simpan Ulasan
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse min-w-[640px]">
                  <thead className="bg-[#FFF9F5] border-b border-[#EFE5EA] text-xs text-[#6F6369]">
                    <tr>
                      <th className="p-3.5 font-semibold">Pet Shop</th>
                      <th className="p-3.5 font-semibold">Rating</th>
                      <th className="p-3.5 font-semibold">Komentar</th>
                      <th className="p-3.5 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4EEF1]">
                    {filteredReviews.map((rev) => (
                      <tr key={rev.review_id}>
                        <td className="p-3.5 text-xs font-semibold text-[#554B50] whitespace-nowrap">
                          {rev.shop_name || `#${rev.shop_id}`}
                        </td>
                        <td className="p-3.5 font-mono-num text-xs whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <Star className="w-3.5 h-3.5 fill-[#F8D8B8] text-[#B87333]" />
                            {rev.rating} / 5
                          </span>
                        </td>
                        <td className="p-3.5 text-xs text-[#6F6369] leading-relaxed">
                          {rev.comment || 'Informasi belum tersedia'}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditReview(rev)}
                            className="p-2 rounded-lg text-[#554B50] hover:bg-[#FFF9F5] cursor-pointer"
                            title="Edit ulasan"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.review_id)}
                            className="p-2 rounded-lg text-[#7A3E1D] hover:bg-[#F8D8B8]/40 cursor-pointer"
                            title="Hapus ulasan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ASSESSMENTS CRUD TAB */}
          {activeTab === 'assessments' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#554B50]">
                    Kelola Penilaian Kelayakan
                  </h1>
                  <p className="text-sm text-[#6F6369]">
                    Kelola skor kebersihan, fasilitas, produk, kualitas pelayanan, total skor, dan
                    status kelayakan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateAssessment}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold hover:bg-[#3F373B] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Penilaian</span>
                </button>
              </div>

              {showAssessmentForm && (
                <form
                  onSubmit={handleSaveAssessment}
                  className="bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-5 space-y-4"
                >
                  <div className="font-display font-bold text-base text-[#554B50]">
                    {editingAssessmentId ? 'Edit Penilaian Kelayakan' : 'Tambah Penilaian Baru'}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Pet Shop
                      </label>
                      <select
                        required
                        value={assessmentForm.shop_id}
                        onChange={(e) =>
                          setAssessmentForm({ ...assessmentForm, shop_id: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      >
                        {shops.map((s) => (
                          <option key={s.shop_id} value={s.shop_id}>
                            {s.shop_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Tanggal Penilaian
                      </label>
                      <input
                        type="date"
                        required
                        value={assessmentForm.assessment_date}
                        onChange={(e) =>
                          setAssessmentForm({ ...assessmentForm, assessment_date: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Kebersihan (1-5)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        required
                        value={assessmentForm.cleanliness}
                        onChange={(e) => updateAssessmentScores('cleanliness', e.target.value)}
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Fasilitas (1-5)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        required
                        value={assessmentForm.facilities}
                        onChange={(e) => updateAssessmentScores('facilities', e.target.value)}
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Produk (1-5)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        required
                        value={assessmentForm.products}
                        onChange={(e) => updateAssessmentScores('products', e.target.value)}
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Kualitas Pelayanan (1-5)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        required
                        value={assessmentForm.service_quality}
                        onChange={(e) => updateAssessmentScores('service_quality', e.target.value)}
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Total Skor
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={assessmentForm.total_score}
                        onChange={(e) =>
                          setAssessmentForm({ ...assessmentForm, total_score: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm font-mono-num rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#554B50] mb-1">
                        Status Kelayakan
                      </label>
                      <select
                        value={assessmentForm.eligibility}
                        onChange={(e) =>
                          setAssessmentForm({
                            ...assessmentForm,
                            eligibility: e.target.value as 'Layak' | 'Kurang Layak',
                          })
                        }
                        className="w-full px-3 py-2 text-sm rounded-xl bg-[#FFFFFF] border border-[#E5D8DE]"
                      >
                        <option value="Layak">Layak</option>
                        <option value="Kurang Layak">Kurang Layak</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAssessmentForm(false)}
                      className="px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold cursor-pointer"
                    >
                      Simpan Penilaian
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse min-w-[720px]">
                  <thead className="bg-[#FFF9F5] border-b border-[#EFE5EA] text-xs text-[#6F6369]">
                    <tr>
                      <th className="p-3.5 font-semibold">Pet Shop</th>
                      <th className="p-3.5 font-semibold text-center">Kebersihan</th>
                      <th className="p-3.5 font-semibold text-center">Fasilitas</th>
                      <th className="p-3.5 font-semibold text-center">Produk</th>
                      <th className="p-3.5 font-semibold text-center">Pelayanan</th>
                      <th className="p-3.5 font-semibold text-right">Total</th>
                      <th className="p-3.5 font-semibold">Status</th>
                      <th className="p-3.5 font-semibold">Tanggal</th>
                      <th className="p-3.5 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4EEF1]">
                    {assessments.map((a) => (
                      <tr key={a.assessment_id}>
                        <td className="p-3.5 text-xs font-semibold text-[#554B50]">
                          {a.shop_name || `#${a.shop_id}`}
                        </td>
                        <td className="p-3.5 font-mono-num text-center">{a.cleanliness}</td>
                        <td className="p-3.5 font-mono-num text-center">{a.facilities}</td>
                        <td className="p-3.5 font-mono-num text-center">{a.products}</td>
                        <td className="p-3.5 font-mono-num text-center">{a.service_quality}</td>
                        <td className="p-3.5 font-mono-num font-bold text-right">
                          {Number(a.total_score).toFixed(0)}
                        </td>
                        <td className="p-3.5">
                          <EligibilityTag eligibility={a.eligibility} />
                        </td>
                        <td className="p-3.5 font-mono-num text-xs text-[#6F6369]">
                          {a.assessment_date}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditAssessment(a)}
                            className="p-2 rounded-lg text-[#554B50] hover:bg-[#FFF9F5] cursor-pointer"
                            title="Edit penilaian"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAssessment(a.assessment_id)}
                            className="p-2 rounded-lg text-[#7A3E1D] hover:bg-[#F8D8B8]/40 cursor-pointer"
                            title="Hapus penilaian"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* DELIVERY & CHAT ADMIN TAB */}
          {activeTab === 'delivery' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display font-bold text-2xl text-[#554B50]">
                    Aoi Go! &amp; Live Chat
                  </h1>
                  <p className="text-sm text-[#6F6369]">
                    Kelola permintaan Aoi Go! dan balas chat pengunjung secara langsung.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadAllData}
                  className="px-3.5 py-2 rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] hover:bg-[#F4EEF1] cursor-pointer"
                >
                  Muat Ulang Pesan
                </button>
              </div>

              {deliveryChats.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA] text-center text-sm text-[#6F6369]">
                  Belum ada pesan atau permintaan Aoi Go! dari pengunjung.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <div className="lg:col-span-5 space-y-2.5">
                    {deliveryChats.map((thread) => {
                      const active = activeDeliveryThread?.thread_id === thread.thread_id;
                      return (
                        <button
                          key={thread.thread_id}
                          type="button"
                          onClick={() => setSelectedThreadId(thread.thread_id)}
                          className={`w-full text-left p-4 rounded-2xl border transition-colors cursor-pointer space-y-1.5 ${
                            active
                              ? 'bg-[#C9E7F8]/40 border-[#554B50]'
                              : 'bg-[#FFFFFF] border-[#EFE5EA] hover:bg-[#FFF9F5]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-bold text-sm text-[#554B50]">
                              {thread.sender_name}
                            </span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#FFF9F5] border border-[#EFE5EA] text-[#554B50]">
                              {thread.status}
                            </span>
                          </div>
                          <div className="text-xs font-mono-num text-[#6F6369]">
                            WA: {thread.whatsapp_number}
                          </div>
                          {thread.shop_name && (
                            <div className="text-xs text-[#1E4D6B]">{thread.shop_name}</div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {activeDeliveryThread && (
                    <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F4EEF1]">
                        <div>
                          <div className="font-display font-bold text-base text-[#554B50]">
                            {activeDeliveryThread.sender_name} · #{activeDeliveryThread.thread_id}
                          </div>
                          <div className="text-xs text-[#6F6369] font-mono-num">
                            {activeDeliveryThread.whatsapp_number}
                            {activeDeliveryThread.shop_name ? ` · ${activeDeliveryThread.shop_name}` : ''}
                          </div>
                        </div>

                        <select
                          value={activeDeliveryThread.status}
                          onChange={(e) =>
                            handleChangeDeliveryStatus(
                              activeDeliveryThread.thread_id,
                              e.target.value as 'Menunggu' | 'Diproses' | 'Selesai'
                            )
                          }
                          aria-label="Ubah status permintaan"
                          className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] text-[#554B50]"
                        >
                          <option value="Menunggu">Menunggu</option>
                          <option value="Diproses">Diproses</option>
                          <option value="Selesai">Selesai</option>
                        </select>
                      </div>

                      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                        {activeDeliveryThread.messages.map((m) => (
                          <div
                            key={m.message_id}
                            className={`flex ${m.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                m.sender === 'admin'
                                  ? 'bg-[#554B50] text-[#FFFFFF]'
                                  : 'bg-[#FFF9F5] border border-[#EFE5EA] text-[#554B50]'
                              }`}
                            >
                              <div className="text-[11px] opacity-75 mb-0.5 font-semibold">
                                {m.sender === 'admin'
                                  ? 'Admin AOI PAWS'
                                  : activeDeliveryThread.sender_name}
                              </div>
                              <div>{m.text}</div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <form
                        onSubmit={handleSendAdminReply}
                        className="flex items-center gap-2 pt-2 border-t border-[#F4EEF1]"
                      >
                        <input
                          type="text"
                          required
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Tulis balasan untuk pengunjung..."
                          className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold hover:bg-[#3F373B] cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Balas</span>
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
