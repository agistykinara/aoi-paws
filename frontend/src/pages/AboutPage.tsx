import {
  Cat,
  ClipboardCheck,
  Dog,
  HeartHandshake,
  Instagram,
  Mail,
  MapPin,
  PawPrint,
  Share2,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import React from 'react';
import type { AppPage } from '../types';

interface AboutPageProps {
  onNavigate: (page: AppPage) => void;
}

const CRITERIA = [
  {
    number: '01',
    title: 'Kebersihan (Cleanliness)',
    description:
      'Menilai kebersihan area penjualan, ruang grooming, kandang penitipan, dan sanitasi lingkungan pet shop.',
    bg: 'bg-[#D8EBD9]/50',
  },
  {
    number: '02',
    title: 'Fasilitas (Facilities)',
    description:
      'Menilai kelengkapan sarana penunjang perawatan hewan, kenyamanan ruang tunggu, dan keamanan area hewan.',
    bg: 'bg-[#C9E7F8]/50',
  },
  {
    number: '03',
    title: 'Produk (Products)',
    description:
      'Menilai ketersediaan kebutuhan hewan peliharaan yang tersimpan rapi dan sesuai standar penyimpanan.',
    bg: 'bg-[#F6C9DC]/45',
  },
  {
    number: '04',
    title: 'Kualitas Pelayanan (Service Quality)',
    description:
      'Menilai keramahan staf, ketepatan respons informasi, serta mutu layanan grooming maupun konsultasi kesehatan.',
    bg: 'bg-[#E8DDF8]/55',
  },
];

const SOCIAL_CHANNELS = [
  {
    platform: 'Instagram',
    handle: '@aoipaws.pkp',
    caption: 'Info pet shop terverifikasi, tips anabul, & update komunitas Pangkalpinang.',
    accentBg: 'bg-[#F6C9DC]/45',
  },
  {
    platform: 'TikTok',
    handle: '@aoipaws.pangkalpinang',
    caption: 'Video singkat review tempat grooming, pet hotel, dan daily paw moments.',
    accentBg: 'bg-[#C9E7F8]/45',
  },
  {
    platform: 'Facebook Page',
    handle: 'AOI PAWS Pangkalpinang',
    caption: 'Forum sharing sesama pet lovers di Kepulauan Bangka Belitung.',
    accentBg: 'bg-[#E8DDF8]/50',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
      {/* Main About Us Section */}
      <section className="relative rounded-3xl bg-[#FFF9F5] border border-[#EFE5EA] p-6 sm:p-10 lg:p-12 overflow-hidden">
        <div className="pointer-events-none select-none absolute top-5 right-6 text-[#F6C9DC]/60 hidden sm:flex items-center gap-3">
          <PawPrint className="w-7 h-7 rotate-12" aria-hidden="true" />
          <Cat className="w-6 h-6 -rotate-6 text-[#C9E7F8]" aria-hidden="true" />
          <Dog className="w-6 h-6 rotate-6 text-[#E8DDF8]" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7E3050]">
                <PawPrint className="w-4 h-4" aria-hidden="true" />
                <span>About Us · Tim &amp; Komunitas AOI PAWS Pangkalpinang</span>
              </div>

              <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#554B50] text-balance">
                Get to Know AOI PAWS! 🐾
              </h1>

              <h2 className="font-display font-bold text-lg sm:text-xl text-[#1E4D6B] text-balance">
                Your Paw-some Guide to Pet Shops in Pangkalpinang
              </h2>
            </div>

            <div className="space-y-3.5 text-base text-[#554B50]/90 leading-relaxed">
              <p>
                Hi, pet lovers! Welcome to AOI PAWS, your little guide to discovering pet shops
                around Pangkalpinang! Lahir dari kepedulian kami sesama pemilik anabul di Bangka
                Belitung, kami ingin setiap pemilik hewan peliharaan bisa merasa tenang saat
                memilih tempat perawatan, grooming, maupun belanja kebutuhan harian.
              </p>
              <p>
                Here, you can explore local pet shops, check their locations, discover available
                products and services, read customer reviews, and learn more about each shop&apos;s
                assessment.
              </p>

              {/* Highlighted Delivery & Assistance Feature */}
              <div className="rounded-2xl bg-gradient-to-r from-[#C9E7F8]/45 via-[#FFFFFF] to-[#F6C9DC]/45 border border-[#E5D8DE] p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2.5 text-sm font-display font-bold text-[#554B50]">
                  <span className="w-8 h-8 rounded-xl bg-[#C9E7F8] text-[#1E4D6B] flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>Delivery &amp; Assistance (Aoi Go!)</span>
                </div>
                <p className="text-sm text-[#554B50] leading-relaxed">
                  Need pet supplies but don&apos;t have time to visit the store? No worries! With our{' '}
                  <strong className="font-semibold text-[#554B50]">Aoi Go!</strong>{' '}
                  feature, you can send your pet supply requests and chat directly with our Admin
                  team for fast assistance.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('delivery')}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#554B50] text-[#FFFFFF] text-xs font-semibold hover:bg-[#3F373B] transition-colors cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buka Halaman Aoi Go!</span>
                  </button>
                </div>
              </div>

              <p>
                From finding the right pet shop to getting your furry friend&apos;s daily
                essentials, AOI PAWS is here to make everything easier and more convenient.
              </p>

              <p className="font-display font-bold text-base text-[#7E3050] pt-1">
                Because every little paw deserves the best care! 🐶🐱🩷
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('shops')}
                className="px-5 py-2.5 rounded-xl bg-[#554B50] text-[#FFFFFF] text-sm font-semibold hover:bg-[#3F373B] transition-colors cursor-pointer"
              >
                Explore Pet Shops
              </button>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="px-5 py-2.5 rounded-xl bg-[#C9E7F8] text-[#1E4D6B] text-sm font-semibold hover:bg-[#B4DCF4] transition-colors cursor-pointer"
              >
                Explore Map
              </button>
              <button
                type="button"
                onClick={() => onNavigate('compare')}
                className="px-5 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#EFE5EA] text-[#554B50] text-sm font-semibold hover:bg-[#F6C9DC]/35 transition-colors cursor-pointer"
              >
                Bandingkan Penilaian
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-stretch">
            <div className="w-full rounded-2xl overflow-hidden border border-[#EFE5EA] bg-[#FFFFFF] shadow-sm">
              <img
                src="/src/assets/images/about_pet_care_cute_1796731009862.jpg"
                alt="Ilustrasi perawatan hewan peliharaan AOI PAWS"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Kontak Pengaduan, Email Resmi & Media Sosial */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Kontak Pengaduan & Bantuan */}
        <div className="lg:col-span-7 bg-[#FFFFFF] rounded-3xl border border-[#EFE5EA] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E4D6B]">
              <HeartHandshake className="w-4 h-4" aria-hidden="true" />
              <span>Layanan Pengaduan &amp; Bantuan Pengunjung</span>
            </div>
            <h2 className="font-display font-bold text-2xl text-[#554B50]">
              Kontak Pengaduan &amp; Customer Care
            </h2>
            <p className="text-sm text-[#6F6369] leading-relaxed">
              Menemukan data pet shop yang perlu diperbarui, punya saran penilaian kelayakan, atau
              ingin menyampaikan pengaduan layanan? Tim AOI PAWS siap mendengarkan dan menindaklanjuti
              masukanmu dengan ramah.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#7E3050]">
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Email Pengaduan</span>
              </div>
              <a
                href="mailto:pengaduan@aoipaws.id"
                className="block font-mono-num font-bold text-sm text-[#554B50] hover:underline"
              >
                pengaduan@aoipaws.id
              </a>
              <p className="text-xs text-[#6F6369] leading-relaxed">
                Untuk laporan kendala layanan, koreksi data pet shop, atau masukan kelayakan.
              </p>
            </div>

            <div className="rounded-2xl bg-[#FFF9F5] border border-[#EFE5EA] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1E4D6B]">
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Email Umum &amp; Kerja Sama</span>
              </div>
              <a
                href="mailto:hello@aoipaws.id"
                className="block font-mono-num font-bold text-sm text-[#554B50] hover:underline"
              >
                hello@aoipaws.id
              </a>
              <p className="text-xs text-[#6F6369] leading-relaxed">
                Untuk pertanyaan umum, kolaborasi komunitas pet lovers, dan informasi mitra.
              </p>
            </div>
          </div>
        </div>

        {/* Media Sosial Resmi */}
        <div className="lg:col-span-5 bg-[#FFF9F5] rounded-3xl border border-[#EFE5EA] p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7E3050]">
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>Stay Connected With Us</span>
            </div>
            <h2 className="font-display font-bold text-2xl text-[#554B50]">
              Media Sosial AOI PAWS
            </h2>
            <p className="text-sm text-[#6F6369]">
              Ikuti kanal resmi kami untuk kabar pet shop terbaru dan tips merawat anabul di
              Pangkalpinang.
            </p>
          </div>

          <div className="space-y-3">
            {SOCIAL_CHANNELS.map((item) => (
              <div
                key={item.platform}
                className={`rounded-2xl border border-[#EFE5EA] p-4 space-y-1 ${item.accentBg}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#554B50]">
                    <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{item.platform}</span>
                  </span>
                  <span className="font-mono-num text-xs font-bold text-[#554B50]">
                    {item.handle}
                  </span>
                </div>
                <p className="text-xs text-[#554B50]/85 leading-relaxed">{item.caption}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Kriteria Penilaian */}
      <section className="space-y-6">
        <div>
          <h2 className="font-display font-bold text-2xl text-[#554B50]">
            Empat Kriteria Penilaian Kelayakan
          </h2>
          <p className="mt-1 text-sm text-[#6F6369]">
            Setiap pet shop dinilai pada skala 1 hingga 5 untuk empat komponen berikut, menghasilkan
            total skor maksimal 20 dan status Layak atau Kurang Layak.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {CRITERIA.map((item) => (
            <div
              key={item.number}
              className={`rounded-2xl border border-[#EFE5EA] p-6 space-y-2.5 ${item.bg}`}
            >
              <div className="font-mono-num text-xs font-semibold text-[#6F6369]">
                Kriteria {item.number}
              </div>
              <h3 className="font-display font-bold text-lg text-[#554B50]">{item.title}</h3>
              <p className="text-sm text-[#554B50]/85 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Prinsip Data */}
      <section className="bg-[#FFF9F5] rounded-2xl border border-[#EFE5EA] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <MapPin className="w-5 h-5 text-[#554B50]" aria-hidden="true" />
          <h3 className="font-display font-semibold text-base text-[#554B50]">
            Koordinat Geografis Akurat
          </h3>
          <p className="text-sm text-[#6F6369] leading-relaxed">
            Setiap penanda peta berasal langsung dari kolom spasial POINT pada basis data resmi.
          </p>
        </div>
        <div className="space-y-2">
          <ClipboardCheck className="w-5 h-5 text-[#554B50]" aria-hidden="true" />
          <h3 className="font-display font-semibold text-base text-[#554B50]">
            Tanpa Informasi Fiktif
          </h3>
          <p className="text-sm text-[#6F6369] leading-relaxed">
            AOI PAWS hanya menyajikan data faktual pet shop yang tersedia seperti layanan, ulasan,
            dan skor penilaian tanpa rekayasa harga atau jam operasional.
          </p>
        </div>
        <div className="space-y-2">
          <ShieldCheck className="w-5 h-5 text-[#554B50]" aria-hidden="true" />
          <h3 className="font-display font-semibold text-base text-[#554B50]">
            Status Kelayakan Jelas
          </h3>
          <p className="text-sm text-[#6F6369] leading-relaxed">
            Memudahkan masyarakat membedakan tempat usaha berstatus Layak dan Kurang Layak sebelum
            berkunjung.
          </p>
        </div>
      </section>
    </div>
  );
};
