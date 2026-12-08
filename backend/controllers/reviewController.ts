import { Request, Response } from 'express';
import { repository } from '../config/repository.ts';

function parseId(raw: string | string[] | undefined): number | null {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const num = Number(str);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function getAllReviews(req: Request, res: Response): Promise<void> {
  try {
    const shopId = req.query.shop_id ? Number(req.query.shop_id) : undefined;
    const reviews = await repository.listReviews({
      shopId: shopId && Number.isInteger(shopId) ? shopId : undefined,
    });
    res.json({ data: reviews });
  } catch (err) {
    console.error('getAllReviews error:', err);
    res.status(500).json({ error: 'Gagal memuat data ulasan.' });
  }
}

export async function getReviewsByShop(req: Request, res: Response): Promise<void> {
  const shopId = parseId(req.params.shopId);
  if (!shopId) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }
  try {
    const exists = await repository.shopExists(shopId);
    if (!exists) {
      res.status(404).json({ error: 'Pet shop tidak ditemukan.' });
      return;
    }
    const reviews = await repository.listReviews({ shopId });
    res.json({ data: reviews });
  } catch (err) {
    console.error('getReviewsByShop error:', err);
    res.status(500).json({ error: 'Gagal memuat ulasan pet shop.' });
  }
}

export async function createReview(req: Request, res: Response): Promise<void> {
  const { shop_id, rating, comment } = req.body ?? {};
  const shopId = Number(shop_id);
  const parsedRating = Number(rating);

  if (!Number.isInteger(shopId) || shopId <= 0) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }
  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    res.status(400).json({ error: 'Rating harus berupa angka bulat antara 1 hingga 5.' });
    return;
  }

  try {
    const exists = await repository.shopExists(shopId);
    if (!exists) {
      res.status(404).json({ error: 'Pet shop tujuan tidak ditemukan.' });
      return;
    }
    const created = await repository.createReview({
      shop_id: shopId,
      rating: parsedRating,
      comment: typeof comment === 'string' && comment.trim() ? comment.trim() : null,
    });
    res.status(201).json({ data: created });
  } catch (err) {
    console.error('createReview error:', err);
    res.status(500).json({ error: 'Gagal menambahkan ulasan.' });
  }
}

export async function updateReview(req: Request, res: Response): Promise<void> {
  const reviewId = parseId(req.params.id);
  if (!reviewId) {
    res.status(400).json({ error: 'ID ulasan tidak valid.' });
    return;
  }
  const { shop_id, rating, comment } = req.body ?? {};
  const shopId = Number(shop_id);
  const parsedRating = Number(rating);

  if (!Number.isInteger(shopId) || shopId <= 0) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }
  if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    res.status(400).json({ error: 'Rating harus berupa angka bulat antara 1 hingga 5.' });
    return;
  }

  try {
    const exists = await repository.shopExists(shopId);
    if (!exists) {
      res.status(404).json({ error: 'Pet shop tujuan tidak ditemukan.' });
      return;
    }
    const updated = await repository.updateReview(reviewId, {
      shop_id: shopId,
      rating: parsedRating,
      comment: typeof comment === 'string' && comment.trim() ? comment.trim() : null,
    });
    if (!updated) {
      res.status(404).json({ error: 'Ulasan tidak ditemukan.' });
      return;
    }
    res.json({ data: updated });
  } catch (err) {
    console.error('updateReview error:', err);
    res.status(500).json({ error: 'Gagal memperbarui ulasan.' });
  }
}

export async function deleteReview(req: Request, res: Response): Promise<void> {
  const reviewId = parseId(req.params.id);
  if (!reviewId) {
    res.status(400).json({ error: 'ID ulasan tidak valid.' });
    return;
  }
  try {
    const deleted = await repository.deleteReview(reviewId);
    if (!deleted) {
      res.status(404).json({ error: 'Ulasan tidak ditemukan.' });
      return;
    }
    res.json({ message: 'Ulasan berhasil dihapus.' });
  } catch (err) {
    console.error('deleteReview error:', err);
    res.status(500).json({ error: 'Gagal menghapus ulasan.' });
  }
}
