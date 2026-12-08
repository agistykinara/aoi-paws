export interface PetShopRecord {
  shop_id: number;
  shop_name: string;
  address: string;
  phone: string | null;
  description: string | null;
  latitude: number;
  longitude: number;
  created_at: string;
}

export interface ServiceRecord {
  service_id: number;
  shop_id: number;
  service_name: string;
  category: 'produk' | 'layanan';
  description: string | null;
}

export interface ReviewRecord {
  review_id: number;
  shop_id: number;
  rating: number;
  comment: string | null;
}

export interface AssessmentRecord {
  assessment_id: number;
  shop_id: number;
  cleanliness: number;
  facilities: number;
  products: number;
  service_quality: number;
  total_score: number;
  eligibility: 'Layak' | 'Kurang Layak';
  assessment_date: string;
}

export interface UserRecord {
  user_id: number;
  username: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface FavoriteRecord {
  user_id: number;
  shop_id: number;
  created_at: string;
}

// Exact seed records extracted from database/petshop.sql (petshop_pangkalpinang_30424110811)
// WKB SRID 4326 POINT geometries decoded from the SQL dump
export const localStore = {
  pet_shops: [
    {
      shop_id: 1,
      shop_name: 'Bangka Petcare & Petshop',
      address: 'Jl. Fatmawati, Jl. Kampak No.121, Bukit Merapin, Gerunggang, Pangkalpinang',
      phone: '0822-1407-1717',
      description: 'Pet shop yang menyediakan berbagai kebutuhan hewan peliharaan.',
      latitude: -2.1134543,
      longitude: 106.086853,
      created_at: '2026-11-03T12:51:42.000Z',
    },
    {
      shop_id: 2,
      shop_name: 'Premiere Pet Store',
      address: 'Jl. Depati Hamzah, Semabung Lama, Kec. Bukitintan, Kota Pangkal Pinang, Kepulauan Bangka Belitung 33684',
      phone: '0819-4944-3554',
      description: 'Pet store yang menyediakan kebutuhan hewan peliharaan.',
      latitude: -2.1359083,
      longitude: 106.1298671,
      created_at: '2026-11-03T12:51:42.000Z',
    },
    {
      shop_id: 3,
      shop_name: 'Gaga Petshop ,Pet Grooming & Pet Hotel',
      address: 'Perumahan genio city residence 2, Jl. R.Hundani Masuk perumahan gang pertama BLOK A NO.10, paling, ujung barisan kanan, Kota Pangkal Pinang',
      phone: '0822-9960-5686',
      description: 'Menyediakan berbagai kebutuhan hewan peliharaan.',
      latitude: -2.0979615,
      longitude: 106.115097,
      created_at: '2026-11-03T12:51:42.000Z',
    },
    {
      shop_id: 4,
      shop_name: 'BABELIA VET',
      address: 'Jl. Depati Hamzah, Air Itam, Kec. Bukitintan, Kota Pangkal Pinang',
      phone: '0823-6071-9941',
      description: 'Menyediakan berbagai kebutuhan hewan peliharaan.',
      latitude: -2.1414874,
      longitude: 106.1492305,
      created_at: '2026-11-03T12:51:42.000Z',
    },
    {
      shop_id: 5,
      shop_name: 'NAGASATWA Pet Shop & Vet Care',
      address: 'Jl. Depati Hamzah, Air Itam, Kec. Bukitintan, Kota Pangkal Pinang',
      phone: '0823-6071-9941',
      description: 'Menyediakan berbagai kebutuhan hewan peliharaan.',
      latitude: -2.1421235,
      longitude: 106.155062,
      created_at: '2026-11-03T12:51:42.000Z',
    },
  ] as PetShopRecord[],

  services: [
    {
      service_id: 1,
      shop_id: 1,
      service_name: 'Penjualan Kebutuhan Hewan',
      category: 'produk',
      description: 'Layanan penjualan kebutuhan hewan peliharaan',
    },
    {
      service_id: 2,
      shop_id: 2,
      service_name: 'Penjualan Kebutuhan Hewan',
      category: 'produk',
      description: 'Layanan penjualan kebutuhan hewan peliharaan',
    },
    {
      service_id: 3,
      shop_id: 3,
      service_name: 'Grooming',
      category: 'layanan',
      description: 'Layanan perawatan dan pembersihan hewan',
    },
    {
      service_id: 4,
      shop_id: 3,
      service_name: 'Penitipan Hewan',
      category: 'layanan',
      description: 'Layanan penitipan hewan sementara',
    },
    {
      service_id: 5,
      shop_id: 4,
      service_name: 'Konsultasi Kesehatan Hewan',
      category: 'layanan',
      description: 'Layanan konsultasi kesehatan hewan',
    },
    {
      service_id: 6,
      shop_id: 5,
      service_name: 'Konsultasi Kesehatan Hewan',
      category: 'layanan',
      description: 'Layanan konsultasi kesehatan hewan',
    },
  ] as ServiceRecord[],

  reviews: [
    {
      review_id: 1,
      shop_id: 1,
      rating: 1,
      comment: 'Ulasan Google Maps - Rina Alqurnia: Mengeluhkan cara petugas menjawab pertanyaan yang dinilai kurang sopan. Ringkasan dari komentar yang terlihat.',
    },
    {
      review_id: 2,
      shop_id: 1,
      rating: 3,
      comment: 'Ulasan Google Maps - Etty Afriani Yarmin: Mengeluhkan respons lambat ketika bertanya tentang vaksin hewan. Ringkasan dari komentar yang terlihat.',
    },
    {
      review_id: 3,
      shop_id: 2,
      rating: 5,
      comment: 'Google Maps - Felsia Samsung: Harga terjangkau, tempat nyaman, staf ramah, dan produk lengkap.',
    },
    {
      review_id: 4,
      shop_id: 2,
      rating: 5,
      comment: 'Google Maps - Veni Yulidarsi: Harga terjangkau, staf ramah dan membantu pelanggan, serta pengalaman grooming memuaskan.',
    },
    {
      review_id: 5,
      shop_id: 3,
      rating: 5,
      comment: 'Google Maps - Sasa Sasa: Staf ramah, pelayanan pet hotel baik, kucing dirawat dengan baik dan pulang dalam keadaan sehat. Kekurangannya lokasi jauh dari rumah.',
    },
    {
      review_id: 6,
      shop_id: 3,
      rating: 4,
      comment: 'Google Maps - Fahrudin Ju: Pelayanan ramah dan cukup memuaskan.',
    },
    {
      review_id: 7,
      shop_id: 4,
      rating: 5,
      comment: 'Google Maps - Monix Jim: Hasil grooming bersih dan wangi.',
    },
    {
      review_id: 8,
      shop_id: 4,
      rating: 5,
      comment: 'Google Maps - Brenda Vanessa: Dokter ramah dan pengalaman vaksinasi kucing dinilai baik.',
    },
    {
      review_id: 9,
      shop_id: 5,
      rating: 1,
      comment: 'Google Maps - Agil Wahyu: Mengeluhkan sikap kasir dan kurangnya penjelasan mengenai kategori ukuran grooming kucing.',
    },
    {
      review_id: 10,
      shop_id: 5,
      rating: 1,
      comment: 'Google Maps - Jg Dfg: Mengeluhkan pelayanan kasir yang dinilai sangat buruk.',
    },
  ] as ReviewRecord[],

  assessments: [
    {
      assessment_id: 1,
      shop_id: 1,
      cleanliness: 4,
      facilities: 4,
      products: 5,
      service_quality: 4,
      total_score: 17,
      eligibility: 'Layak',
      assessment_date: '2026-11-03',
    },
    {
      assessment_id: 2,
      shop_id: 2,
      cleanliness: 4,
      facilities: 4,
      products: 5,
      service_quality: 5,
      total_score: 18,
      eligibility: 'Layak',
      assessment_date: '2026-11-03',
    },
    {
      assessment_id: 3,
      shop_id: 3,
      cleanliness: 4,
      facilities: 4,
      products: 4,
      service_quality: 5,
      total_score: 17,
      eligibility: 'Layak',
      assessment_date: '2026-11-03',
    },
    {
      assessment_id: 4,
      shop_id: 4,
      cleanliness: 5,
      facilities: 4,
      products: 4,
      service_quality: 5,
      total_score: 18,
      eligibility: 'Layak',
      assessment_date: '2026-11-03',
    },
    {
      assessment_id: 5,
      shop_id: 5,
      cleanliness: 3,
      facilities: 3,
      products: 3,
      service_quality: 3,
      total_score: 12,
      eligibility: 'Kurang Layak',
      assessment_date: '2026-11-03',
    },
  ] as AssessmentRecord[],

  users: [
    {
      user_id: 1,
      username: 'AOI PAWS User',
      email: 'aoipaws@gmail.com',
      password_hash: '$2b$10$M9dpXOwGEGyLtkbaqPZV6.YdXzaLyffd3jkpMVX8svCjwDvptWQT6',
      created_at: '2026-12-08T00:00:00.000Z',
    },
  ] as UserRecord[],
  userProfiles: {
    1: {
      full_name: 'Pet Lover Pangkalpinang',
      avatar_url: '/src/assets/images/hero_aoi_paws_cute_1796731009353.jpg',
    },
  } as Record<number, { full_name: string | null; avatar_url: string | null }>,
  favorites: [] as FavoriteRecord[],

  deliveryChats: [] as Array<{
    thread_id: number;
    chat_secret: string;
    sender_name: string;
    sender_email: string | null;
    whatsapp_number: string;
    shop_id: number | null;
    shop_name: string | null;
    status: 'Menunggu' | 'Diproses' | 'Selesai';
    created_at: string;
    messages: Array<{
      message_id: number;
      sender: 'user' | 'admin';
      text: string;
      created_at: string;
    }>;
  }>,

  counters: {
    shop_id: 6,
    service_id: 7,
    review_id: 11,
    assessment_id: 13,
    user_id: 2,
    delivery_thread_id: 1,
    delivery_message_id: 1,
  },

  claimedAdmin: null as { email: string; username: string; password_hash: string } | null,
};
