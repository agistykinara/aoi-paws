import {
  RefreshCw,
  Send,
  ShieldCheck,
  Truck,
  User,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import type { AuthUser, DeliveryThread, PetShop } from '../types';

interface AoiDeliveryPageProps {
  shops: PetShop[];
  visitorUser: AuthUser | null;
  onOpenUserAuth: () => void;
  onOpenUserProfile: () => void;
}

export const AoiDeliveryPage: React.FC<AoiDeliveryPageProps> = ({
  shops,
  visitorUser,
  onOpenUserAuth,
  onOpenUserProfile,
}) => {
  const [senderName, setSenderName] = useState(
    visitorUser?.full_name || visitorUser?.username || ''
  );
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [selectedShopId, setSelectedShopId] = useState('');
  const [initialMessage, setInitialMessage] = useState('');
  const [activeThread, setActiveThread] = useState<DeliveryThread | null>(null);
  const [chatSecret, setChatSecret] = useState<string | null>(null);
  const [followUpText, setFollowUpText] = useState('');
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatSending, setChatSending] = useState(false);

  useEffect(() => {
    if (visitorUser && !senderName) {
      setSenderName(visitorUser.full_name || visitorUser.username);
    }
  }, [visitorUser, senderName]);

  useEffect(() => {
    if (!activeThread || !chatSecret) return;
    const timer = setInterval(async () => {
      try {
        const updated = await api.getDeliveryChatThread(activeThread.thread_id, chatSecret);
        setActiveThread(updated);
      } catch {
        // Ignore transient polling error
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [activeThread?.thread_id, chatSecret]);

  const handleStartChat = async (e: React.FormEvent) => {
    e.preventDefault();
    setChatError(null);
    setChatSending(true);
    try {
      const created = await api.createDeliveryChat({
        sender_name: senderName,
        sender_email: visitorUser?.email || null,
        whatsapp_number: whatsappNumber,
        shop_id: selectedShopId ? Number(selectedShopId) : null,
        message: initialMessage,
      });
      setActiveThread(created);
      setChatSecret(created.chat_secret || null);
      setInitialMessage('');
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Gagal mengirim permintaan.');
    } finally {
      setChatSending(false);
    }
  };

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !chatSecret || !followUpText.trim()) return;
    setChatError(null);
    setChatSending(true);
    try {
      const updated = await api.sendUserDeliveryMessage(
        activeThread.thread_id,
        chatSecret,
        followUpText
      );
      setActiveThread(updated);
      setFollowUpText('');
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Gagal mengirim pesan.');
    } finally {
      setChatSending(false);
    }
  };

  const handleRefreshChat = async () => {
    if (!activeThread || !chatSecret) return;
    try {
      const updated = await api.getDeliveryChatThread(activeThread.thread_id, chatSecret);
      setActiveThread(updated);
    } catch {
      // Ignore transient refresh error
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#F6C9DC]/55 text-[#7E3050] text-xs font-semibold">
            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Aoi Go! · Pangkalpinang</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#554B50]">
            Aoi Go! Delivery &amp; Assistance 🐾
          </h1>
          <p className="text-sm sm:text-base text-[#6F6369] max-w-2xl leading-relaxed">
            Tidak sempat datang langsung ke pet shop? Kirim permintaan kebutuhan hewan peliharaan
            Anda dan diskusi langsung bersama Admin AOI PAWS melalui Live Chat di bawah ini.
          </p>
        </div>

        {visitorUser ? (
          <button
            type="button"
            onClick={onOpenUserProfile}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#FFF9F5] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] hover:bg-[#F6C9DC]/30 cursor-pointer shrink-0"
          >
            {visitorUser.avatar_url ? (
              <img
                src={visitorUser.avatar_url}
                alt={visitorUser.username}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <User className="w-4 h-4 text-[#7E3050]" />
            )}
            <span>{visitorUser.full_name || visitorUser.username} · Edit Profil</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenUserAuth}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F6C9DC]/55 text-[#7E3050] text-xs font-semibold hover:bg-[#F6C9DC]/80 transition-colors cursor-pointer shrink-0"
          >
            <User className="w-3.5 h-3.5" />
            <span>Login User</span>
          </button>
        )}
      </div>

      {/* Main Delivery & Chat Admin Panel */}
      <div className="rounded-3xl bg-gradient-to-br from-[#FFF9F5] via-[#FFFFFF] to-[#C9E7F8]/30 border border-[#EFE5EA] p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left column: Cute illustration */}
          <div className="lg:col-span-5 flex items-stretch">
            <div className="w-full rounded-2xl overflow-hidden border border-[#EFE5EA] bg-[#FFFFFF]">
              <img
                src="/src/assets/images/delivery_paws_cute_1796731009003.jpg"
                alt="Ilustrasi Aoi Go! AOI PAWS"
                referrerPolicy="no-referrer"
                className="w-full h-full min-h-[280px] object-cover"
              />
            </div>
          </div>

          {/* Right column: Interactive Chat Admin */}
          <div className="lg:col-span-7 bg-[#FFFFFF] rounded-2xl border border-[#EFE5EA] p-5 sm:p-6 flex flex-col justify-between">
            {!activeThread ? (
              <form onSubmit={handleStartChat} className="space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F4EEF1]">
                  <div>
                    <h2 className="font-display font-bold text-lg text-[#554B50]">
                      Kirim Permintaan &amp; Chat Admin
                    </h2>
                    <p className="text-xs text-[#6F6369]">
                      Pesan masuk langsung ke kotak masuk Admin AOI PAWS.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#234E28]">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Terhubung ke Admin</span>
                  </span>
                </div>

                {chatError && (
                  <div className="p-3 rounded-xl bg-[#F8D8B8]/50 border border-[#F8D8B8] text-xs text-[#7A3E1D]">
                    {chatError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#554B50] mb-1">
                      Nama Anda
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Nama lengkap"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#554B50] mb-1">
                      Nomor WhatsApp Anda
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={8}
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="08xx-xxxx-xxxx"
                      className="w-full px-3.5 py-2.5 text-sm font-mono-num rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#554B50] mb-1">
                    Pilih Pet Shop Tujuan (Opsional)
                  </label>
                  <select
                    value={selectedShopId}
                    onChange={(e) => setSelectedShopId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
                  >
                    <option value="">Rekomendasikan Pet Shop Terbaik</option>
                    {shops.map((s) => (
                      <option key={s.shop_id} value={s.shop_id}>
                        {s.shop_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#554B50] mb-1">
                    Detail Kebutuhan &amp; Alamat Pengantaran
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={initialMessage}
                    onChange={(e) => setInitialMessage(e.target.value)}
                    placeholder="Contoh: Halo Admin, saya butuh makanan kucing dan pasir wangi diantar ke area Bukitintan..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={chatSending}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#554B50] text-[#FFFFFF] text-sm font-semibold hover:bg-[#3F373B] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>{chatSending ? 'Mengirim...' : 'Kirim & Mulai Chat Admin'}</span>
                </button>
              </form>
            ) : (
              <div className="flex flex-col h-full justify-between space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F4EEF1]">
                  <div>
                    <div className="font-display font-bold text-base text-[#554B50]">
                      Live Chat Admin · #{activeThread.thread_id}
                    </div>
                    <div className="text-xs text-[#6F6369]">
                      Status:{' '}
                      <span className="font-semibold text-[#1E4D6B]">{activeThread.status}</span>
                      {activeThread.shop_name ? ` · ${activeThread.shop_name}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleRefreshChat}
                      className="p-2 rounded-lg bg-[#FFF9F5] border border-[#EFE5EA] text-[#554B50] hover:bg-[#F4EEF1] cursor-pointer"
                      title="Perbarui pesan"
                      aria-label="Perbarui pesan"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveThread(null);
                        setChatSecret(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#FFF9F5] border border-[#EFE5EA] text-xs font-semibold text-[#554B50] cursor-pointer"
                    >
                      Permintaan Baru
                    </button>
                  </div>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 py-1">
                  {activeThread.messages.map((m) => (
                    <div
                      key={m.message_id}
                      className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          m.sender === 'user'
                            ? 'bg-[#554B50] text-[#FFFFFF]'
                            : 'bg-[#C9E7F8]/55 text-[#554B50] border border-[#C9E7F8]'
                        }`}
                      >
                        <div className="text-[11px] opacity-75 mb-0.5 font-semibold">
                          {m.sender === 'user' ? activeThread.sender_name : 'Admin AOI PAWS'}
                        </div>
                        <div>{m.text}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {chatError && (
                  <div className="p-2.5 rounded-xl bg-[#F8D8B8]/50 text-xs text-[#7A3E1D]">
                    {chatError}
                  </div>
                )}

                <form
                  onSubmit={handleSendFollowUp}
                  className="flex items-center gap-2 pt-2 border-t border-[#F4EEF1]"
                >
                  <input
                    type="text"
                    required
                    value={followUpText}
                    onChange={(e) => setFollowUpText(e.target.value)}
                    placeholder="Tulis balasan untuk Admin..."
                    className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-[#E5D8DE] bg-[#FFFFFF] text-[#554B50] focus:outline-none focus:border-[#554B50]"
                  />
                  <button
                    type="submit"
                    disabled={chatSending}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#554B50] text-[#FFFFFF] text-sm font-semibold hover:bg-[#3F373B] disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Kirim</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
