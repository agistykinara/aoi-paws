import { Request, Response } from 'express';
import { repository } from '../config/repository.ts';

function parseId(raw: string | string[] | undefined): number | null {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const num = Number(str);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function getAllShops(req: Request, res: Response): Promise<void> {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const eligibility = typeof req.query.eligibility === 'string' ? req.query.eligibility : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const shops = await repository.listShops({ search, eligibility, category });
    res.json({ data: shops });
  } catch (err) {
    console.error('getAllShops error:', err);
    res.status(500).json({ error: 'Gagal memuat data pet shop dari database.' });
  }
}

export async function getShopById(req: Request, res: Response): Promise<void> {
  const shopId = parseId(req.params.id);
  if (!shopId) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }
  try {
    const shop = await repository.getShopById(shopId);
    if (!shop) {
      res.status(404).json({ error: 'Pet shop tidak ditemukan.' });
      return;
    }
    res.json({ data: shop });
  } catch (err) {
    console.error('getShopById error:', err);
    res.status(500).json({ error: 'Gagal memuat detail pet shop.' });
  }
}

export async function createShop(req: Request, res: Response): Promise<void> {
  const { shop_name, address, phone, description, latitude, longitude } = req.body ?? {};
  const lat = Number(latitude);
  const lng = Number(longitude);

  if (typeof shop_name !== 'string' || !shop_name.trim()) {
    res.status(400).json({ error: 'Nama pet shop wajib diisi.' });
    return;
  }
  if (typeof address !== 'string' || !address.trim()) {
    res.status(400).json({ error: 'Alamat pet shop wajib diisi.' });
    return;
  }
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    res.status(400).json({ error: 'Koordinat latitude dan longitude tidak valid.' });
    return;
  }

  try {
    const created = await repository.createShop({
      shop_name: shop_name.trim(),
      address: address.trim(),
      phone: typeof phone === 'string' && phone.trim() ? phone.trim() : null,
      description: typeof description === 'string' && description.trim() ? description.trim() : null,
      latitude: lat,
      longitude: lng,
    });
    res.status(201).json({ data: created });
  } catch (err) {
    console.error('createShop error:', err);
    res.status(500).json({ error: 'Gagal menyimpan data pet shop.' });
  }
}

export async function updateShop(req: Request, res: Response): Promise<void> {
  const shopId = parseId(req.params.id);
  if (!shopId) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }

  const { shop_name, address, phone, description, latitude, longitude } = req.body ?? {};
  const lat = Number(latitude);
  const lng = Number(longitude);

  if (typeof shop_name !== 'string' || !shop_name.trim()) {
    res.status(400).json({ error: 'Nama pet shop wajib diisi.' });
    return;
  }
  if (typeof address !== 'string' || !address.trim()) {
    res.status(400).json({ error: 'Alamat pet shop wajib diisi.' });
    return;
  }
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    res.status(400).json({ error: 'Koordinat latitude dan longitude tidak valid.' });
    return;
  }

  try {
    const updated = await repository.updateShop(shopId, {
      shop_name: shop_name.trim(),
      address: address.trim(),
      phone: typeof phone === 'string' && phone.trim() ? phone.trim() : null,
      description: typeof description === 'string' && description.trim() ? description.trim() : null,
      latitude: lat,
      longitude: lng,
    });
    if (!updated) {
      res.status(404).json({ error: 'Pet shop tidak ditemukan.' });
      return;
    }
    res.json({ data: updated });
  } catch (err) {
    console.error('updateShop error:', err);
    res.status(500).json({ error: 'Gagal memperbarui data pet shop.' });
  }
}

export async function deleteShop(req: Request, res: Response): Promise<void> {
  const shopId = parseId(req.params.id);
  if (!shopId) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }

  try {
    const deleted = await repository.deleteShop(shopId);
    if (!deleted) {
      res.status(404).json({ error: 'Pet shop tidak ditemukan.' });
      return;
    }
    res.json({ message: 'Data pet shop berhasil dihapus.' });
  } catch (err) {
    console.error('deleteShop error:', err);
    res.status(500).json({ error: 'Gagal menghapus data pet shop.' });
  }
}
