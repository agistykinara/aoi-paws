export interface PetShop {
  shop_id: number;
  shop_name: string;
  address: string;
  phone: string | null;
  description: string | null;
  latitude: number;
  longitude: number;
  created_at: string;
  avg_rating: number | null;
  review_count: number;
  service_count: number;
  product_count: number;
  cleanliness: number | null;
  facilities: number | null;
  products: number | null;
  service_quality: number | null;
  total_score: number | null;
  eligibility: 'Layak' | 'Kurang Layak' | null;
  assessment_date: string | null;
  services_categories: Array<'produk' | 'layanan'>;
}

export interface ServiceItem {
  service_id: number;
  shop_id: number;
  service_name: string;
  category: 'produk' | 'layanan';
  description: string | null;
  shop_name?: string;
}

export interface ReviewItem {
  review_id: number;
  shop_id: number;
  rating: number;
  comment: string | null;
  shop_name?: string;
}

export interface AssessmentItem {
  assessment_id: number;
  shop_id: number;
  cleanliness: number;
  facilities: number;
  products: number;
  service_quality: number;
  total_score: number;
  eligibility: 'Layak' | 'Kurang Layak';
  assessment_date: string;
  shop_name?: string;
}

export interface PetShopDetail extends PetShop {
  services: ServiceItem[];
  reviews: ReviewItem[];
  assessments: AssessmentItem[];
}

export interface DashboardStats {
  totalShops: number;
  eligibleCount: number;
  lessEligibleCount: number;
  unassessedCount: number;
  totalServices: number;
  productCount: number;
  serviceCount: number;
  totalReviews: number;
  averageRating: number;
  recommendedShops: PetShop[];
  latestShops: PetShop[];
  databaseMode: 'mysql' | 'sql_seeded_runtime';
}

export interface AuthUser {
  user_id: number;
  username: string;
  email: string;
  role: 'admin' | 'user';
  full_name?: string | null;
  avatar_url?: string | null;
}

export interface AdminStatusResponse {
  envConfigured: boolean;
  claimed: boolean;
  readyForLogin: boolean;
  schemaNotice: string;
}

export interface DeliveryMessage {
  message_id: number;
  sender: 'user' | 'admin';
  text: string;
  created_at: string;
}

export interface DeliveryThread {
  thread_id: number;
  chat_secret?: string;
  sender_name: string;
  sender_email: string | null;
  whatsapp_number: string;
  shop_id: number | null;
  shop_name: string | null;
  status: 'Menunggu' | 'Diproses' | 'Selesai';
  created_at: string;
  messages: DeliveryMessage[];
}

export type AppPage =
  | 'home'
  | 'shops'
  | 'map'
  | 'detail'
  | 'compare'
  | 'delivery'
  | 'about'
  | 'admin-login'
  | 'admin';
