import { Request, Response } from 'express';
import { repository } from '../config/repository.ts';

function parseId(raw: string | string[] | undefined): number | null {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const num = Number(str);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function validateScore(val: unknown): number | null {
  const n = Number(val);
  return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
}

export async function getAllAssessments(req: Request, res: Response): Promise<void> {
  try {
    const shopId = req.query.shop_id ? Number(req.query.shop_id) : undefined;
    const eligibility = typeof req.query.eligibility === 'string' ? req.query.eligibility : undefined;
    const assessments = await repository.listAssessments({
      shopId: shopId && Number.isInteger(shopId) ? shopId : undefined,
      eligibility,
    });
    res.json({ data: assessments });
  } catch (err) {
    console.error('getAllAssessments error:', err);
    res.status(500).json({ error: 'Gagal memuat data penilaian kelayakan.' });
  }
}

export async function getAssessmentsByShop(req: Request, res: Response): Promise<void> {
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
    const assessments = await repository.listAssessments({ shopId });
    res.json({ data: assessments });
  } catch (err) {
    console.error('getAssessmentsByShop error:', err);
    res.status(500).json({ error: 'Gagal memuat penilaian pet shop.' });
  }
}

export async function createAssessment(req: Request, res: Response): Promise<void> {
  const { shop_id, cleanliness, facilities, products, service_quality, total_score, eligibility, assessment_date } =
    req.body ?? {};
  const shopId = Number(shop_id);
  const c = validateScore(cleanliness);
  const f = validateScore(facilities);
  const p = validateScore(products);
  const s = validateScore(service_quality);

  if (!Number.isInteger(shopId) || shopId <= 0) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }
  if (c === null || f === null || p === null || s === null) {
    res.status(400).json({ error: 'Nilai kebersihan, fasilitas, produk, dan pelayanan harus antara 1 hingga 5.' });
    return;
  }

  const computedTotal = total_score !== undefined && total_score !== '' ? Number(total_score) : c + f + p + s;
  if (!Number.isFinite(computedTotal) || computedTotal < 0) {
    res.status(400).json({ error: 'Total skor tidak valid.' });
    return;
  }

  const validEligibility =
    eligibility === 'Layak' || eligibility === 'Kurang Layak'
      ? eligibility
      : computedTotal >= 14
        ? 'Layak'
        : 'Kurang Layak';

  const dateStr =
    typeof assessment_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(assessment_date)
      ? assessment_date
      : new Date().toISOString().slice(0, 10);

  try {
    const exists = await repository.shopExists(shopId);
    if (!exists) {
      res.status(404).json({ error: 'Pet shop tujuan tidak ditemukan.' });
      return;
    }
    const created = await repository.createAssessment({
      shop_id: shopId,
      cleanliness: c,
      facilities: f,
      products: p,
      service_quality: s,
      total_score: computedTotal,
      eligibility: validEligibility,
      assessment_date: dateStr,
    });
    res.status(201).json({ data: created });
  } catch (err) {
    console.error('createAssessment error:', err);
    res.status(500).json({ error: 'Gagal menyimpan penilaian kelayakan.' });
  }
}

export async function updateAssessment(req: Request, res: Response): Promise<void> {
  const assessmentId = parseId(req.params.id);
  if (!assessmentId) {
    res.status(400).json({ error: 'ID penilaian tidak valid.' });
    return;
  }

  const { shop_id, cleanliness, facilities, products, service_quality, total_score, eligibility, assessment_date } =
    req.body ?? {};
  const shopId = Number(shop_id);
  const c = validateScore(cleanliness);
  const f = validateScore(facilities);
  const p = validateScore(products);
  const s = validateScore(service_quality);

  if (!Number.isInteger(shopId) || shopId <= 0) {
    res.status(400).json({ error: 'ID pet shop tidak valid.' });
    return;
  }
  if (c === null || f === null || p === null || s === null) {
    res.status(400).json({ error: 'Nilai kebersihan, fasilitas, produk, dan pelayanan harus antara 1 hingga 5.' });
    return;
  }

  const computedTotal = total_score !== undefined && total_score !== '' ? Number(total_score) : c + f + p + s;
  if (!Number.isFinite(computedTotal) || computedTotal < 0) {
    res.status(400).json({ error: 'Total skor tidak valid.' });
    return;
  }

  if (eligibility !== 'Layak' && eligibility !== 'Kurang Layak') {
    res.status(400).json({ error: 'Status kelayakan harus Layak atau Kurang Layak.' });
    return;
  }

  const dateStr =
    typeof assessment_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(assessment_date)
      ? assessment_date
      : new Date().toISOString().slice(0, 10);

  try {
    const exists = await repository.shopExists(shopId);
    if (!exists) {
      res.status(404).json({ error: 'Pet shop tujuan tidak ditemukan.' });
      return;
    }
    const updated = await repository.updateAssessment(assessmentId, {
      shop_id: shopId,
      cleanliness: c,
      facilities: f,
      products: p,
      service_quality: s,
      total_score: computedTotal,
      eligibility,
      assessment_date: dateStr,
    });
    if (!updated) {
      res.status(404).json({ error: 'Data penilaian tidak ditemukan.' });
      return;
    }
    res.json({ data: updated });
  } catch (err) {
    console.error('updateAssessment error:', err);
    res.status(500).json({ error: 'Gagal memperbarui data penilaian.' });
  }
}

export async function deleteAssessment(req: Request, res: Response): Promise<void> {
  const assessmentId = parseId(req.params.id);
  if (!assessmentId) {
    res.status(400).json({ error: 'ID penilaian tidak valid.' });
    return;
  }
  try {
    const deleted = await repository.deleteAssessment(assessmentId);
    if (!deleted) {
      res.status(404).json({ error: 'Data penilaian tidak ditemukan.' });
      return;
    }
    res.json({ message: 'Data penilaian berhasil dihapus.' });
  } catch (err) {
    console.error('deleteAssessment error:', err);
    res.status(500).json({ error: 'Gagal menghapus data penilaian.' });
  }
}
