import type {
  AdminStatusResponse,
  AssessmentItem,
  AuthUser,
  DashboardStats,
  DeliveryThread,
  PetShop,
  PetShopDetail,
  ReviewItem,
  ServiceItem,
} from '../types';

const API_BASE = '/api';

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || `Permintaan gagal (${res.status})`);
  }
  return payload as T;
}

export const api = {
  // Shops
  async getShops(params?: { search?: string; eligibility?: string; category?: string }): Promise<PetShop[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.eligibility && params.eligibility !== 'all') query.set('eligibility', params.eligibility);
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await request<{ data: PetShop[] }>(`/shops${qs}`);
    return res.data;
  },

  async getShopById(id: number): Promise<PetShopDetail> {
    const res = await request<{ data: PetShopDetail }>(`/shops/${id}`);
    return res.data;
  },

  async createShop(
    data: {
      shop_name: string;
      address: string;
      phone: string | null;
      description: string | null;
      latitude: number;
      longitude: number;
    },
    token: string
  ): Promise<PetShopDetail> {
    const res = await request<{ data: PetShopDetail }>(
      '/shops',
      { method: 'POST', body: JSON.stringify(data) },
      token
    );
    return res.data;
  },

  async updateShop(
    id: number,
    data: {
      shop_name: string;
      address: string;
      phone: string | null;
      description: string | null;
      latitude: number;
      longitude: number;
    },
    token: string
  ): Promise<PetShopDetail> {
    const res = await request<{ data: PetShopDetail }>(
      `/shops/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      token
    );
    return res.data;
  },

  async deleteShop(id: number, token: string): Promise<void> {
    await request(`/shops/${id}`, { method: 'DELETE' }, token);
  },

  // Services
  async getServices(params?: { category?: string; shop_id?: number }): Promise<ServiceItem[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.shop_id) query.set('shop_id', String(params.shop_id));
    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await request<{ data: ServiceItem[] }>(`/services${qs}`);
    return res.data;
  },

  async createService(
    data: { shop_id: number; service_name: string; category: 'produk' | 'layanan'; description: string | null },
    token: string
  ): Promise<ServiceItem> {
    const res = await request<{ data: ServiceItem }>(
      '/services',
      { method: 'POST', body: JSON.stringify(data) },
      token
    );
    return res.data;
  },

  async updateService(
    id: number,
    data: { shop_id: number; service_name: string; category: 'produk' | 'layanan'; description: string | null },
    token: string
  ): Promise<ServiceItem> {
    const res = await request<{ data: ServiceItem }>(
      `/services/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      token
    );
    return res.data;
  },

  async deleteService(id: number, token: string): Promise<void> {
    await request(`/services/${id}`, { method: 'DELETE' }, token);
  },

  // Reviews
  async getReviews(shopId?: number): Promise<ReviewItem[]> {
    const qs = shopId ? `?shop_id=${shopId}` : '';
    const res = await request<{ data: ReviewItem[] }>(`/reviews${qs}`);
    return res.data;
  },

  async createReview(
    data: { shop_id: number; rating: number; comment: string | null },
    token: string
  ): Promise<ReviewItem> {
    const res = await request<{ data: ReviewItem }>(
      '/reviews',
      { method: 'POST', body: JSON.stringify(data) },
      token
    );
    return res.data;
  },

  async updateReview(
    id: number,
    data: { shop_id: number; rating: number; comment: string | null },
    token: string
  ): Promise<ReviewItem> {
    const res = await request<{ data: ReviewItem }>(
      `/reviews/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      token
    );
    return res.data;
  },

  async deleteReview(id: number, token: string): Promise<void> {
    await request(`/reviews/${id}`, { method: 'DELETE' }, token);
  },

  // Assessments
  async getAssessments(shopId?: number): Promise<AssessmentItem[]> {
    const qs = shopId ? `?shop_id=${shopId}` : '';
    const res = await request<{ data: AssessmentItem[] }>(`/assessments${qs}`);
    return res.data;
  },

  async createAssessment(
    data: {
      shop_id: number;
      cleanliness: number;
      facilities: number;
      products: number;
      service_quality: number;
      total_score: number;
      eligibility: 'Layak' | 'Kurang Layak';
      assessment_date: string;
    },
    token: string
  ): Promise<AssessmentItem> {
    const res = await request<{ data: AssessmentItem }>(
      '/assessments',
      { method: 'POST', body: JSON.stringify(data) },
      token
    );
    return res.data;
  },

  async updateAssessment(
    id: number,
    data: {
      shop_id: number;
      cleanliness: number;
      facilities: number;
      products: number;
      service_quality: number;
      total_score: number;
      eligibility: 'Layak' | 'Kurang Layak';
      assessment_date: string;
    },
    token: string
  ): Promise<AssessmentItem> {
    const res = await request<{ data: AssessmentItem }>(
      `/assessments/${id}`,
      { method: 'PUT', body: JSON.stringify(data) },
      token
    );
    return res.data;
  },

  async deleteAssessment(id: number, token: string): Promise<void> {
    await request(`/assessments/${id}`, { method: 'DELETE' }, token);
  },

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await request<{ data: DashboardStats }>('/dashboard/stats');
    return res.data;
  },

  async getDashboardAssessments(): Promise<AssessmentItem[]> {
    const res = await request<{ data: AssessmentItem[] }>('/dashboard/assessments');
    return res.data;
  },

  // Auth
  async registerUser(data: { username: string; email: string; password: string }): Promise<{ token: string; user: AuthUser }> {
    return request('/auth/register', { method: 'POST', body: JSON.stringify(data) });
  },

  async loginUser(data: { email: string; password: string }): Promise<{ token: string; user: AuthUser }> {
    return request('/auth/login', { method: 'POST', body: JSON.stringify(data) });
  },

  async updateProfile(
    data: { username: string; full_name: string | null; avatar_url: string | null },
    token: string
  ): Promise<{ token: string; user: AuthUser }> {
    return request('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }, token);
  },

  async getAdminStatus(): Promise<AdminStatusResponse> {
    return request('/auth/admin/status');
  },

  async setupAdmin(data: { username: string; email: string; password: string }): Promise<{ token: string; user: AuthUser }> {
    return request('/auth/admin/setup', { method: 'POST', body: JSON.stringify(data) });
  },

  async loginAdmin(data: { email: string; password: string }): Promise<{ token: string; user: AuthUser }> {
    return request('/auth/admin/login', { method: 'POST', body: JSON.stringify(data) });
  },

  // Favorites
  async getFavorites(token: string): Promise<PetShop[]> {
    const res = await request<{ data: PetShop[] }>('/favorites', {}, token);
    return res.data;
  },

  async addFavorite(shopId: number, token: string): Promise<void> {
    await request('/favorites', { method: 'POST', body: JSON.stringify({ shop_id: shopId }) }, token);
  },

  async removeFavorite(shopId: number, token: string): Promise<void> {
    await request(`/favorites/${shopId}`, { method: 'DELETE' }, token);
  },

  // Delivery & Assistance Chat
  async listDeliveryChats(token: string): Promise<DeliveryThread[]> {
    const res = await request<{ data: DeliveryThread[] }>('/delivery-chats', {}, token);
    return res.data;
  },

  async createDeliveryChat(data: {
    sender_name: string;
    sender_email: string | null;
    whatsapp_number: string;
    shop_id: number | null;
    message: string;
  }): Promise<DeliveryThread> {
    const res = await request<{ data: DeliveryThread }>('/delivery-chats', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async getDeliveryChatThread(threadId: number, key: string): Promise<DeliveryThread> {
    const res = await request<{ data: DeliveryThread }>(
      `/delivery-chats/thread/${threadId}?key=${encodeURIComponent(key)}`
    );
    return res.data;
  },

  async sendUserDeliveryMessage(
    threadId: number,
    key: string,
    text: string
  ): Promise<DeliveryThread> {
    const res = await request<{ data: DeliveryThread }>(`/delivery-chats/${threadId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ key, text }),
    });
    return res.data;
  },

  async sendAdminDeliveryReply(
    threadId: number,
    text: string,
    token: string
  ): Promise<DeliveryThread> {
    const res = await request<{ data: DeliveryThread }>(
      `/delivery-chats/${threadId}/reply`,
      { method: 'POST', body: JSON.stringify({ text }) },
      token
    );
    return res.data;
  },

  async updateDeliveryChatStatus(
    threadId: number,
    status: 'Menunggu' | 'Diproses' | 'Selesai',
    token: string
  ): Promise<DeliveryThread> {
    const res = await request<{ data: DeliveryThread }>(
      `/delivery-chats/${threadId}/status`,
      { method: 'PUT', body: JSON.stringify({ status }) },
      token
    );
    return res.data;
  },

  async downloadAdminFile(
    fileKey: 'zip' | 'complete-sql' | 'base-sql',
    token: string
  ): Promise<{ blob: Blob; filename: string }> {
    const fallbackNames: Record<'zip' | 'complete-sql' | 'base-sql', string> = {
      zip: 'aoi_paws_sql.zip',
      'complete-sql': 'aoi_paws_complete.sql',
      'base-sql': 'petshop.sql',
    };
    const res = await fetch(`${API_BASE}/admin/downloads/${encodeURIComponent(fileKey)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      let msg = 'Gagal mengunduh file.';
      try {
        const errBody = await res.json();
        if (errBody?.error) msg = errBody.error;
      } catch {
        // ignore JSON parse failure
      }
      throw new Error(msg);
    }
    const blob = await res.blob();
    return {
      blob,
      filename: fallbackNames[fileKey],
    };
  },
};
