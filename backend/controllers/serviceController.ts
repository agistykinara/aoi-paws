import { Request, Response } from 'express';
import { repository } from '../config/repository.ts';

function parseId(raw: string | string[] | undefined): number | null {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const num = Number(str);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function getAllServices(req: Request, res: Response): Promise<void> {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const shopId = req.query.shop_id ? Number(req.query.shop_id) : undefined;
    const services = await repository.listServices({
      category,
      shopId: shopId && Number.isInteger(shopId) ? shopId : undefined,
    });
    res.json({ data: services });
  } catch (err) {
    console.error('getAllServices error:', err);
    res.status(500).json({ error: 'Gagal memuat data produk dan layanan.' });
  }
}

export async function getServicesByShop(req: Request, res: Response): Promise<void> {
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
    const services = await repository.listServices({ shopId });
    res.json({ data: services });
  } catch (err) {
    console.error('getServicesByShop error:', err);
    res.status(500).json({ error: 'Gagal memuat produk dan layanan pet shop.' });
  }
}

export async function createService(req: Request, res: Response): Promise<void> {
  const { shop_id, service_name, category, description } = req.body ?? {};
  const shopId = Number(shop_id);
  if (!Number.isInteger(shopId) || shopId <= 0) {
    res.status(400).json({ error: 'ID pet shop wajib dipilih dengan benar.' });
    return;
  }
  if (typeof service_name !== 'string' || !service_name.trim()) {
    res.status(400).json({ error: 'Nama produk atau layanan wajib diisi.' });
    return;
  }
  if (category !== 'produk' && category !== 'layanan') {
    res.status(400).json({ error: 'Kategori harus bernilai produk atau layanan.' });
    return;
  }

  try {
    const exists = await repository.shopExists(shopId);
    if (!exists) {
      res.status(404).json({ error: 'Pet shop tujuan tidak ditemukan.' });
      return;
    }
    const created = await repository.createService({
      shop_id: shopId,
      service_name: service_name.trim(),
      category,
      description: typeof description === 'string' && description.trim() ? description.trim() : null,
    });
    res.status(201).json({ data: created });
  } catch (err) {
    console.error('createService error:', err);
    res.status(500).json({ error: 'Gagal menambahkan produk atau layanan.' });
  }
}

export async function updateService(req: Request, res: Response): Promise<void> {
  const serviceId = parseId(req.params.id);
  if (!serviceId) {
    res.status(400).json({ error: 'ID produk/layanan tidak valid.' });
    return;
  }
  const { shop_id, service_name, category, description } = req.body ?? {};
  const shopId = Number(shop_id);
  if (!Number.isInteger(shopId) || shopId <= 0) {
    res.status(400).json({ error: 'ID pet shop wajib dipilih dengan benar.' });
    return;
  }
  if (typeof service_name !== 'string' || !service_name.trim()) {
    res.status(400).json({ error: 'Nama produk atau layanan wajib diisi.' });
    return;
  }
  if (category !== 'produk' && category !== 'layanan') {
    res.status(400).json({ error: 'Kategori harus bernilai produk atau layanan.' });
    return;
  }

  try {
    const exists = await repository.shopExists(shopId);
    if (!exists) {
      res.status(404).json({ error: 'Pet shop tujuan tidak ditemukan.' });
      return;
    }
    const updated = await repository.updateService(serviceId, {
      shop_id: shopId,
      service_name: service_name.trim(),
      category,
      description: typeof description === 'string' && description.trim() ? description.trim() : null,
    });
    if (!updated) {
      res.status(404).json({ error: 'Produk atau layanan tidak ditemukan.' });
      return;
    }
    res.json({ data: updated });
  } catch (err) {
    console.error('updateService error:', err);
    res.status(500).json({ error: 'Gagal memperbarui produk atau layanan.' });
  }
}

export async function deleteService(req: Request, res: Response): Promise<void> {
  const serviceId = parseId(req.params.id);
  if (!serviceId) {
    res.status(400).json({ error: 'ID produk/layanan tidak valid.' });
    return;
  }
  try {
    const deleted = await repository.deleteService(serviceId);
    if (!deleted) {
      res.status(404).json({ error: 'Produk atau layanan tidak ditemukan.' });
      return;
    }
    res.json({ message: 'Produk atau layanan berhasil dihapus.' });
  } catch (err) {
    console.error('deleteService error:', err);
    res.status(500).json({ error: 'Gagal menghapus produk atau layanan.' });
  }
}
