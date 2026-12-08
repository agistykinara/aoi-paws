import { Response } from 'express';
import { repository } from '../config/repository.ts';
import { AuthenticatedRequest } from '../middlewares/auth.ts';

export async function getFavorites(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user || req.user.user_id <= 0) {
    res.status(403).json({ error: 'Fitur favorit tersedia untuk akun user terdaftar.' });
    return;
  }
  try {
    const favorites = await repository.listFavoritesByUser(req.user.user_id);
    res.json({ data: favorites });
  } catch (err) {
    console.error('getFavorites error:', err);
    res.status(500).json({ error: 'Gagal memuat daftar favorit.' });
  }
}

export async function addFavorite(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user || req.user.user_id <= 0) {
    res.status(403).json({ error: 'Silakan login sebagai user untuk menyimpan favorit.' });
    return;
  }
  const shopId = Number(req.body?.shop_id);
  if (!Number.isInteger(shopId) || shopId <= 0) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }

  try {
    const exists = await repository.shopExists(shopId);
    if (!exists) {
      res.status(404).json({ error: 'Pet shop tidak ditemukan.' });
      return;
    }
    const result = await repository.addFavorite(req.user.user_id, shopId);
    res.status(result.added ? 201 : 200).json({
      message: result.added ? 'Ditambahkan ke daftar favorit.' : 'Pet shop sudah ada di daftar favorit.',
      added: result.added,
    });
  } catch (err) {
    console.error('addFavorite error:', err);
    res.status(500).json({ error: 'Gagal menambahkan pet shop ke favorit.' });
  }
}

export async function removeFavorite(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user || req.user.user_id <= 0) {
    res.status(403).json({ error: 'Silakan login sebagai user.' });
    return;
  }
  const raw = Array.isArray(req.params.shopId) ? req.params.shopId[0] : req.params.shopId;
  const shopId = Number(raw);
  if (!Number.isInteger(shopId) || shopId <= 0) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }

  try {
    const removed = await repository.removeFavorite(req.user.user_id, shopId);
    if (!removed) {
      res.status(404).json({ error: 'Data favorit tidak ditemukan.' });
      return;
    }
    res.json({ message: 'Dihapus dari daftar favorit.' });
  } catch (err) {
    console.error('removeFavorite error:', err);
    res.status(500).json({ error: 'Gagal menghapus favorit.' });
  }
}
