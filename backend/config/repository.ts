import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { getMysqlPool } from './db.ts';
import {
  AssessmentRecord,
  FavoriteRecord,
  localStore,
  PetShopRecord,
  ReviewRecord,
  ServiceRecord,
  UserRecord,
} from './localStore.ts';

export interface ShopSummary extends PetShopRecord {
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

export interface ShopDetail extends ShopSummary {
  services: ServiceRecord[];
  reviews: ReviewRecord[];
  assessments: AssessmentRecord[];
}

function toIsoDate(val: unknown): string {
  if (!val) return '';
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

function toTimestamp(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

function enrichShopLocal(shop: PetShopRecord): ShopSummary {
  const shopServices = localStore.services.filter((s) => s.shop_id === shop.shop_id);
  const shopReviews = localStore.reviews.filter((r) => r.shop_id === shop.shop_id);
  const shopAssessments = localStore.assessments
    .filter((a) => a.shop_id === shop.shop_id)
    .sort((a, b) => b.assessment_date.localeCompare(a.assessment_date) || b.assessment_id - a.assessment_id);

  const latest = shopAssessments[0] || null;
  const avgRating =
    shopReviews.length > 0
      ? Number((shopReviews.reduce((acc, r) => acc + r.rating, 0) / shopReviews.length).toFixed(2))
      : null;

  const categories = Array.from(new Set(shopServices.map((s) => s.category)));

  return {
    ...shop,
    avg_rating: avgRating,
    review_count: shopReviews.length,
    service_count: shopServices.filter((s) => s.category === 'layanan').length,
    product_count: shopServices.filter((s) => s.category === 'produk').length,
    cleanliness: latest ? latest.cleanliness : null,
    facilities: latest ? latest.facilities : null,
    products: latest ? latest.products : null,
    service_quality: latest ? latest.service_quality : null,
    total_score: latest ? Number(latest.total_score) : null,
    eligibility: latest ? latest.eligibility : null,
    assessment_date: latest ? latest.assessment_date : null,
    services_categories: categories,
  };
}

export const repository = {
  async listShops(filters?: { search?: string; eligibility?: string; category?: string }): Promise<ShopSummary[]> {
    const pool = await getMysqlPool();
    let shops: ShopSummary[] = [];

    if (pool) {
      const [shopRows] = await pool.execute<RowDataPacket[]>(
        `SELECT shop_id, shop_name, address, phone, description,
                ST_Y(ST_SRID(location, 0)) AS latitude,
                ST_X(ST_SRID(location, 0)) AS longitude,
                created_at
         FROM pet_shops
         ORDER BY shop_id ASC`
      );
      const [serviceRows] = await pool.execute<RowDataPacket[]>(
        `SELECT service_id, shop_id, service_name, category, description FROM services`
      );
      const [reviewRows] = await pool.execute<RowDataPacket[]>(
        `SELECT review_id, shop_id, rating, comment FROM reviews`
      );
      const [assessmentRows] = await pool.execute<RowDataPacket[]>(
        `SELECT assessment_id, shop_id, cleanliness, facilities, products, service_quality, total_score, eligibility, assessment_date
         FROM assessments
         ORDER BY assessment_date DESC, assessment_id DESC`
      );

      shops = shopRows.map((row) => {
        const sid = Number(row.shop_id);
        const sServices = serviceRows.filter((s) => Number(s.shop_id) === sid);
        const sReviews = reviewRows.filter((r) => Number(r.shop_id) === sid);
        const sAssessments = assessmentRows.filter((a) => Number(a.shop_id) === sid);
        const latest = sAssessments[0] || null;
        const avgRating =
          sReviews.length > 0
            ? Number((sReviews.reduce((acc, r) => acc + Number(r.rating), 0) / sReviews.length).toFixed(2))
            : null;
        const categories = Array.from(
          new Set(sServices.map((s) => s.category as 'produk' | 'layanan'))
        );

        return {
          shop_id: sid,
          shop_name: String(row.shop_name),
          address: String(row.address),
          phone: row.phone ? String(row.phone) : null,
          description: row.description ? String(row.description) : null,
          latitude: Number(row.latitude),
          longitude: Number(row.longitude),
          created_at: toTimestamp(row.created_at),
          avg_rating: avgRating,
          review_count: sReviews.length,
          service_count: sServices.filter((s) => s.category === 'layanan').length,
          product_count: sServices.filter((s) => s.category === 'produk').length,
          cleanliness: latest ? Number(latest.cleanliness) : null,
          facilities: latest ? Number(latest.facilities) : null,
          products: latest ? Number(latest.products) : null,
          service_quality: latest ? Number(latest.service_quality) : null,
          total_score: latest && latest.total_score !== null ? Number(latest.total_score) : null,
          eligibility: latest ? (latest.eligibility as 'Layak' | 'Kurang Layak') : null,
          assessment_date: latest ? toIsoDate(latest.assessment_date) : null,
          services_categories: categories,
        };
      });
    } else {
      shops = localStore.pet_shops.map(enrichShopLocal);
    }

    if (filters?.search) {
      const q = filters.search.trim().toLowerCase();
      shops = shops.filter(
        (s) => s.shop_name.toLowerCase().includes(q) || s.address.toLowerCase().includes(q)
      );
    }
    if (filters?.eligibility && filters.eligibility !== 'all') {
      shops = shops.filter((s) => s.eligibility === filters.eligibility);
    }
    if (filters?.category && filters.category !== 'all') {
      shops = shops.filter((s) =>
        s.services_categories.includes(filters.category as 'produk' | 'layanan')
      );
    }

    return shops;
  },

  async getShopById(shopId: number): Promise<ShopDetail | null> {
    const pool = await getMysqlPool();
    if (pool) {
      const [shopRows] = await pool.execute<RowDataPacket[]>(
        `SELECT shop_id, shop_name, address, phone, description,
                ST_Y(ST_SRID(location, 0)) AS latitude,
                ST_X(ST_SRID(location, 0)) AS longitude,
                created_at
         FROM pet_shops
         WHERE shop_id = ?`,
        [shopId]
      );
      if (shopRows.length === 0) return null;

      const row = shopRows[0];
      const [serviceRows] = await pool.execute<RowDataPacket[]>(
        `SELECT service_id, shop_id, service_name, category, description FROM services WHERE shop_id = ? ORDER BY service_id ASC`,
        [shopId]
      );
      const [reviewRows] = await pool.execute<RowDataPacket[]>(
        `SELECT review_id, shop_id, rating, comment FROM reviews WHERE shop_id = ? ORDER BY review_id DESC`,
        [shopId]
      );
      const [assessmentRows] = await pool.execute<RowDataPacket[]>(
        `SELECT assessment_id, shop_id, cleanliness, facilities, products, service_quality, total_score, eligibility, assessment_date
         FROM assessments WHERE shop_id = ? ORDER BY assessment_date DESC, assessment_id DESC`,
        [shopId]
      );

      const services: ServiceRecord[] = serviceRows.map((s) => ({
        service_id: Number(s.service_id),
        shop_id: Number(s.shop_id),
        service_name: String(s.service_name),
        category: s.category as 'produk' | 'layanan',
        description: s.description ? String(s.description) : null,
      }));
      const reviews: ReviewRecord[] = reviewRows.map((r) => ({
        review_id: Number(r.review_id),
        shop_id: Number(r.shop_id),
        rating: Number(r.rating),
        comment: r.comment ? String(r.comment) : null,
      }));
      const assessments: AssessmentRecord[] = assessmentRows.map((a) => ({
        assessment_id: Number(a.assessment_id),
        shop_id: Number(a.shop_id),
        cleanliness: Number(a.cleanliness),
        facilities: Number(a.facilities),
        products: Number(a.products),
        service_quality: Number(a.service_quality),
        total_score: Number(a.total_score),
        eligibility: a.eligibility as 'Layak' | 'Kurang Layak',
        assessment_date: toIsoDate(a.assessment_date),
      }));

      const latest = assessments[0] || null;
      const avgRating =
        reviews.length > 0
          ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(2))
          : null;

      return {
        shop_id: Number(row.shop_id),
        shop_name: String(row.shop_name),
        address: String(row.address),
        phone: row.phone ? String(row.phone) : null,
        description: row.description ? String(row.description) : null,
        latitude: Number(row.latitude),
        longitude: Number(row.longitude),
        created_at: toTimestamp(row.created_at),
        avg_rating: avgRating,
        review_count: reviews.length,
        service_count: services.filter((s) => s.category === 'layanan').length,
        product_count: services.filter((s) => s.category === 'produk').length,
        cleanliness: latest ? latest.cleanliness : null,
        facilities: latest ? latest.facilities : null,
        products: latest ? latest.products : null,
        service_quality: latest ? latest.service_quality : null,
        total_score: latest ? latest.total_score : null,
        eligibility: latest ? latest.eligibility : null,
        assessment_date: latest ? latest.assessment_date : null,
        services_categories: Array.from(new Set(services.map((s) => s.category))),
        services,
        reviews,
        assessments,
      };
    }

    const shop = localStore.pet_shops.find((s) => s.shop_id === shopId);
    if (!shop) return null;

    const summary = enrichShopLocal(shop);
    const services = localStore.services.filter((s) => s.shop_id === shopId);
    const reviews = localStore.reviews.filter((r) => r.shop_id === shopId).slice().reverse();
    const assessments = localStore.assessments
      .filter((a) => a.shop_id === shopId)
      .sort((a, b) => b.assessment_date.localeCompare(a.assessment_date) || b.assessment_id - a.assessment_id);

    return { ...summary, services, reviews, assessments };
  },

  async createShop(input: {
    shop_name: string;
    address: string;
    phone: string | null;
    description: string | null;
    latitude: number;
    longitude: number;
  }): Promise<ShopDetail> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `INSERT INTO pet_shops (shop_name, address, phone, description, location)
         VALUES (?, ?, ?, ?, ST_SRID(POINT(?, ?), 4326))`,
        [input.shop_name, input.address, input.phone, input.description, input.longitude, input.latitude]
      );
      const created = await this.getShopById(res.insertId);
      if (!created) throw new Error('Gagal membaca data pet shop yang baru dibuat');
      return created;
    }

    const newShop: PetShopRecord = {
      shop_id: localStore.counters.shop_id++,
      shop_name: input.shop_name,
      address: input.address,
      phone: input.phone,
      description: input.description,
      latitude: input.latitude,
      longitude: input.longitude,
      created_at: new Date().toISOString(),
    };
    localStore.pet_shops.push(newShop);
    const created = await this.getShopById(newShop.shop_id);
    return created!;
  },

  async updateShop(
    shopId: number,
    input: {
      shop_name: string;
      address: string;
      phone: string | null;
      description: string | null;
      latitude: number;
      longitude: number;
    }
  ): Promise<ShopDetail | null> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `UPDATE pet_shops
         SET shop_name = ?, address = ?, phone = ?, description = ?, location = ST_SRID(POINT(?, ?), 4326)
         WHERE shop_id = ?`,
        [input.shop_name, input.address, input.phone, input.description, input.longitude, input.latitude, shopId]
      );
      if (res.affectedRows === 0) return null;
      return this.getShopById(shopId);
    }

    const idx = localStore.pet_shops.findIndex((s) => s.shop_id === shopId);
    if (idx === -1) return null;
    localStore.pet_shops[idx] = {
      ...localStore.pet_shops[idx],
      shop_name: input.shop_name,
      address: input.address,
      phone: input.phone,
      description: input.description,
      latitude: input.latitude,
      longitude: input.longitude,
    };
    return this.getShopById(shopId);
  },

  async deleteShop(shopId: number): Promise<boolean> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(`DELETE FROM pet_shops WHERE shop_id = ?`, [shopId]);
      return res.affectedRows > 0;
    }

    const idx = localStore.pet_shops.findIndex((s) => s.shop_id === shopId);
    if (idx === -1) return false;
    localStore.pet_shops.splice(idx, 1);
    localStore.services = localStore.services.filter((s) => s.shop_id !== shopId);
    localStore.reviews = localStore.reviews.filter((r) => r.shop_id !== shopId);
    localStore.assessments = localStore.assessments.filter((a) => a.shop_id !== shopId);
    localStore.favorites = localStore.favorites.filter((f) => f.shop_id !== shopId);
    return true;
  },

  async shopExists(shopId: number): Promise<boolean> {
    const pool = await getMysqlPool();
    if (pool) {
      const [rows] = await pool.execute<RowDataPacket[]>(`SELECT shop_id FROM pet_shops WHERE shop_id = ?`, [shopId]);
      return rows.length > 0;
    }
    return localStore.pet_shops.some((s) => s.shop_id === shopId);
  },

  // Services
  async listServices(filters?: { shopId?: number; category?: string }): Promise<Array<ServiceRecord & { shop_name?: string }>> {
    const pool = await getMysqlPool();
    if (pool) {
      let sql = `SELECT s.service_id, s.shop_id, s.service_name, s.category, s.description, p.shop_name
                 FROM services s
                 JOIN pet_shops p ON p.shop_id = s.shop_id`;
      const conditions: string[] = [];
      const params: Array<string | number> = [];

      if (filters?.shopId) {
        conditions.push(`s.shop_id = ?`);
        params.push(filters.shopId);
      }
      if (filters?.category && filters.category !== 'all') {
        conditions.push(`s.category = ?`);
        params.push(filters.category);
      }
      if (conditions.length > 0) sql += ` WHERE ` + conditions.join(' AND ');
      sql += ` ORDER BY s.service_id ASC`;

      const [rows] = await pool.execute<RowDataPacket[]>(sql, params);
      return rows.map((r) => ({
        service_id: Number(r.service_id),
        shop_id: Number(r.shop_id),
        service_name: String(r.service_name),
        category: r.category as 'produk' | 'layanan',
        description: r.description ? String(r.description) : null,
        shop_name: String(r.shop_name),
      }));
    }

    let items = localStore.services.map((s) => ({
      ...s,
      shop_name: localStore.pet_shops.find((p) => p.shop_id === s.shop_id)?.shop_name,
    }));
    if (filters?.shopId) items = items.filter((s) => s.shop_id === filters.shopId);
    if (filters?.category && filters.category !== 'all') items = items.filter((s) => s.category === filters.category);
    return items;
  },

  async createService(input: {
    shop_id: number;
    service_name: string;
    category: 'produk' | 'layanan';
    description: string | null;
  }): Promise<ServiceRecord> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `INSERT INTO services (shop_id, service_name, category, description) VALUES (?, ?, ?, ?)`,
        [input.shop_id, input.service_name, input.category, input.description]
      );
      return { service_id: res.insertId, ...input };
    }
    const created: ServiceRecord = { service_id: localStore.counters.service_id++, ...input };
    localStore.services.push(created);
    return created;
  },

  async updateService(
    serviceId: number,
    input: { shop_id: number; service_name: string; category: 'produk' | 'layanan'; description: string | null }
  ): Promise<ServiceRecord | null> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `UPDATE services SET shop_id = ?, service_name = ?, category = ?, description = ? WHERE service_id = ?`,
        [input.shop_id, input.service_name, input.category, input.description, serviceId]
      );
      if (res.affectedRows === 0) return null;
      return { service_id: serviceId, ...input };
    }
    const idx = localStore.services.findIndex((s) => s.service_id === serviceId);
    if (idx === -1) return null;
    localStore.services[idx] = { service_id: serviceId, ...input };
    return localStore.services[idx];
  },

  async deleteService(serviceId: number): Promise<boolean> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(`DELETE FROM services WHERE service_id = ?`, [serviceId]);
      return res.affectedRows > 0;
    }
    const idx = localStore.services.findIndex((s) => s.service_id === serviceId);
    if (idx === -1) return false;
    localStore.services.splice(idx, 1);
    return true;
  },

  // Reviews
  async listReviews(filters?: { shopId?: number }): Promise<Array<ReviewRecord & { shop_name?: string }>> {
    const pool = await getMysqlPool();
    if (pool) {
      let sql = `SELECT r.review_id, r.shop_id, r.rating, r.comment, p.shop_name
                 FROM reviews r
                 JOIN pet_shops p ON p.shop_id = r.shop_id`;
      const params: number[] = [];
      if (filters?.shopId) {
        sql += ` WHERE r.shop_id = ?`;
        params.push(filters.shopId);
      }
      sql += ` ORDER BY r.review_id DESC`;
      const [rows] = await pool.execute<RowDataPacket[]>(sql, params);
      return rows.map((r) => ({
        review_id: Number(r.review_id),
        shop_id: Number(r.shop_id),
        rating: Number(r.rating),
        comment: r.comment ? String(r.comment) : null,
        shop_name: String(r.shop_name),
      }));
    }

    let items = localStore.reviews
      .map((r) => ({
        ...r,
        shop_name: localStore.pet_shops.find((p) => p.shop_id === r.shop_id)?.shop_name,
      }))
      .slice()
      .reverse();
    if (filters?.shopId) items = items.filter((r) => r.shop_id === filters.shopId);
    return items;
  },

  async createReview(input: { shop_id: number; rating: number; comment: string | null }): Promise<ReviewRecord> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `INSERT INTO reviews (shop_id, rating, comment) VALUES (?, ?, ?)`,
        [input.shop_id, input.rating, input.comment]
      );
      return { review_id: res.insertId, ...input };
    }
    const created: ReviewRecord = { review_id: localStore.counters.review_id++, ...input };
    localStore.reviews.push(created);
    return created;
  },

  async updateReview(
    reviewId: number,
    input: { shop_id: number; rating: number; comment: string | null }
  ): Promise<ReviewRecord | null> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `UPDATE reviews SET shop_id = ?, rating = ?, comment = ? WHERE review_id = ?`,
        [input.shop_id, input.rating, input.comment, reviewId]
      );
      if (res.affectedRows === 0) return null;
      return { review_id: reviewId, ...input };
    }
    const idx = localStore.reviews.findIndex((r) => r.review_id === reviewId);
    if (idx === -1) return null;
    localStore.reviews[idx] = { review_id: reviewId, ...input };
    return localStore.reviews[idx];
  },

  async deleteReview(reviewId: number): Promise<boolean> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(`DELETE FROM reviews WHERE review_id = ?`, [reviewId]);
      return res.affectedRows > 0;
    }
    const idx = localStore.reviews.findIndex((r) => r.review_id === reviewId);
    if (idx === -1) return false;
    localStore.reviews.splice(idx, 1);
    return true;
  },

  // Assessments
  async listAssessments(filters?: { shopId?: number; eligibility?: string }): Promise<Array<AssessmentRecord & { shop_name?: string }>> {
    const pool = await getMysqlPool();
    if (pool) {
      let sql = `SELECT a.assessment_id, a.shop_id, a.cleanliness, a.facilities, a.products, a.service_quality,
                        a.total_score, a.eligibility, a.assessment_date, p.shop_name
                 FROM assessments a
                 JOIN pet_shops p ON p.shop_id = a.shop_id`;
      const cond: string[] = [];
      const params: Array<string | number> = [];
      if (filters?.shopId) {
        cond.push(`a.shop_id = ?`);
        params.push(filters.shopId);
      }
      if (filters?.eligibility && filters.eligibility !== 'all') {
        cond.push(`a.eligibility = ?`);
        params.push(filters.eligibility);
      }
      if (cond.length > 0) sql += ` WHERE ` + cond.join(' AND ');
      sql += ` ORDER BY a.assessment_date DESC, a.assessment_id DESC`;

      const [rows] = await pool.execute<RowDataPacket[]>(sql, params);
      return rows.map((a) => ({
        assessment_id: Number(a.assessment_id),
        shop_id: Number(a.shop_id),
        cleanliness: Number(a.cleanliness),
        facilities: Number(a.facilities),
        products: Number(a.products),
        service_quality: Number(a.service_quality),
        total_score: Number(a.total_score),
        eligibility: a.eligibility as 'Layak' | 'Kurang Layak',
        assessment_date: toIsoDate(a.assessment_date),
        shop_name: String(a.shop_name),
      }));
    }

    let items = localStore.assessments
      .map((a) => ({
        ...a,
        shop_name: localStore.pet_shops.find((p) => p.shop_id === a.shop_id)?.shop_name,
      }))
      .sort((a, b) => b.assessment_date.localeCompare(a.assessment_date) || b.assessment_id - a.assessment_id);
    if (filters?.shopId) items = items.filter((a) => a.shop_id === filters.shopId);
    if (filters?.eligibility && filters.eligibility !== 'all') {
      items = items.filter((a) => a.eligibility === filters.eligibility);
    }
    return items;
  },

  async createAssessment(input: Omit<AssessmentRecord, 'assessment_id'>): Promise<AssessmentRecord> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `INSERT INTO assessments (shop_id, cleanliness, facilities, products, service_quality, total_score, eligibility, assessment_date)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          input.shop_id,
          input.cleanliness,
          input.facilities,
          input.products,
          input.service_quality,
          input.total_score,
          input.eligibility,
          input.assessment_date,
        ]
      );
      return { assessment_id: res.insertId, ...input };
    }
    const created: AssessmentRecord = { assessment_id: localStore.counters.assessment_id++, ...input };
    localStore.assessments.push(created);
    return created;
  },

  async updateAssessment(
    assessmentId: number,
    input: Omit<AssessmentRecord, 'assessment_id'>
  ): Promise<AssessmentRecord | null> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `UPDATE assessments
         SET shop_id = ?, cleanliness = ?, facilities = ?, products = ?, service_quality = ?,
             total_score = ?, eligibility = ?, assessment_date = ?
         WHERE assessment_id = ?`,
        [
          input.shop_id,
          input.cleanliness,
          input.facilities,
          input.products,
          input.service_quality,
          input.total_score,
          input.eligibility,
          input.assessment_date,
          assessmentId,
        ]
      );
      if (res.affectedRows === 0) return null;
      return { assessment_id: assessmentId, ...input };
    }
    const idx = localStore.assessments.findIndex((a) => a.assessment_id === assessmentId);
    if (idx === -1) return null;
    localStore.assessments[idx] = { assessment_id: assessmentId, ...input };
    return localStore.assessments[idx];
  },

  async deleteAssessment(assessmentId: number): Promise<boolean> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(`DELETE FROM assessments WHERE assessment_id = ?`, [
        assessmentId,
      ]);
      return res.affectedRows > 0;
    }
    const idx = localStore.assessments.findIndex((a) => a.assessment_id === assessmentId);
    if (idx === -1) return false;
    localStore.assessments.splice(idx, 1);
    return true;
  },

  // Users
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    const pool = await getMysqlPool();
    if (pool) {
      const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT user_id, username, email, password_hash, created_at FROM users WHERE LOWER(email) = ? LIMIT 1`,
        [normalized]
      );
      if (rows.length === 0) return null;
      const r = rows[0];
      return {
        user_id: Number(r.user_id),
        username: String(r.username),
        email: String(r.email),
        password_hash: String(r.password_hash),
        created_at: toTimestamp(r.created_at),
      };
    }
    return localStore.users.find((u) => u.email.toLowerCase() === normalized) || null;
  },

  async createUser(input: { username: string; email: string; password_hash: string }): Promise<UserRecord> {
    const normalized = input.email.trim().toLowerCase();
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)`,
        [input.username.trim(), normalized, input.password_hash]
      );
      return {
        user_id: res.insertId,
        username: input.username.trim(),
        email: normalized,
        password_hash: input.password_hash,
        created_at: new Date().toISOString(),
      };
    }
    const created: UserRecord = {
      user_id: localStore.counters.user_id++,
      username: input.username.trim(),
      email: normalized,
      password_hash: input.password_hash,
      created_at: new Date().toISOString(),
    };
    localStore.users.push(created);
    return created;
  },

  async findUserById(userId: number): Promise<UserRecord | null> {
    const pool = await getMysqlPool();
    if (pool) {
      const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT user_id, username, email, password_hash, created_at FROM users WHERE user_id = ? LIMIT 1`,
        [userId]
      );
      if (rows.length === 0) return null;
      const r = rows[0];
      return {
        user_id: Number(r.user_id),
        username: String(r.username),
        email: String(r.email),
        password_hash: String(r.password_hash),
        created_at: toTimestamp(r.created_at),
      };
    }
    return localStore.users.find((u) => u.user_id === userId) || null;
  },

  getUserProfileExtra(userId: number): { full_name: string | null; avatar_url: string | null } {
    return localStore.userProfiles[userId] || { full_name: null, avatar_url: null };
  },

  async updateUserProfile(
    userId: number,
    input: { username: string; full_name: string | null; avatar_url: string | null }
  ): Promise<{ user_id: number; username: string; email: string; full_name: string | null; avatar_url: string | null } | null> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `UPDATE users SET username = ? WHERE user_id = ?`,
        [input.username.trim(), userId]
      );
      if (res.affectedRows === 0) return null;
      localStore.userProfiles[userId] = {
        full_name: input.full_name,
        avatar_url: input.avatar_url,
      };
      const updated = await this.findUserById(userId);
      if (!updated) return null;
      return {
        user_id: updated.user_id,
        username: updated.username,
        email: updated.email,
        full_name: input.full_name,
        avatar_url: input.avatar_url,
      };
    }

    const idx = localStore.users.findIndex((u) => u.user_id === userId);
    if (idx === -1) return null;
    localStore.users[idx] = {
      ...localStore.users[idx],
      username: input.username.trim(),
    };
    localStore.userProfiles[userId] = {
      full_name: input.full_name,
      avatar_url: input.avatar_url,
    };
    return {
      user_id: localStore.users[idx].user_id,
      username: localStore.users[idx].username,
      email: localStore.users[idx].email,
      full_name: input.full_name,
      avatar_url: input.avatar_url,
    };
  },

  // Favorites
  async listFavoritesByUser(userId: number): Promise<ShopSummary[]> {
    const pool = await getMysqlPool();
    const allShops = await this.listShops();
    if (pool) {
      const [rows] = await pool.execute<RowDataPacket[]>(
        `SELECT shop_id, created_at FROM favorites WHERE user_id = ? ORDER BY created_at DESC`,
        [userId]
      );
      const favIds = rows.map((r) => Number(r.shop_id));
      return favIds
        .map((id) => allShops.find((s) => s.shop_id === id))
        .filter((s): s is ShopSummary => Boolean(s));
    }
    const favIds = localStore.favorites
      .filter((f) => f.user_id === userId)
      .map((f) => f.shop_id);
    return favIds
      .map((id) => allShops.find((s) => s.shop_id === id))
      .filter((s): s is ShopSummary => Boolean(s));
  },

  async addFavorite(userId: number, shopId: number): Promise<{ added: boolean }> {
    const pool = await getMysqlPool();
    if (pool) {
      const [existing] = await pool.execute<RowDataPacket[]>(
        `SELECT user_id FROM favorites WHERE user_id = ? AND shop_id = ?`,
        [userId, shopId]
      );
      if (existing.length > 0) return { added: false };
      await pool.execute(`INSERT INTO favorites (user_id, shop_id) VALUES (?, ?)`, [userId, shopId]);
      return { added: true };
    }
    const exists = localStore.favorites.some((f) => f.user_id === userId && f.shop_id === shopId);
    if (exists) return { added: false };
    const fav: FavoriteRecord = { user_id: userId, shop_id: shopId, created_at: new Date().toISOString() };
    localStore.favorites.push(fav);
    return { added: true };
  },

  async removeFavorite(userId: number, shopId: number): Promise<boolean> {
    const pool = await getMysqlPool();
    if (pool) {
      const [res] = await pool.execute<ResultSetHeader>(
        `DELETE FROM favorites WHERE user_id = ? AND shop_id = ?`,
        [userId, shopId]
      );
      return res.affectedRows > 0;
    }
    const idx = localStore.favorites.findIndex((f) => f.user_id === userId && f.shop_id === shopId);
    if (idx === -1) return false;
    localStore.favorites.splice(idx, 1);
    return true;
  },
};
