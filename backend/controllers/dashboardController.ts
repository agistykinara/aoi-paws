import { Request, Response } from 'express';
import { isMysqlConnected } from '../config/db.ts';
import { repository } from '../config/repository.ts';

export async function getDashboardStats(_req: Request, res: Response): Promise<void> {
  try {
    const [shops, services, reviews, mysqlConnected] = await Promise.all([
      repository.listShops(),
      repository.listServices(),
      repository.listReviews(),
      isMysqlConnected(),
    ]);

    const totalShops = shops.length;
    const eligibleCount = shops.filter((s) => s.eligibility === 'Layak').length;
    const lessEligibleCount = shops.filter((s) => s.eligibility === 'Kurang Layak').length;
    const unassessedCount = shops.filter((s) => s.eligibility === null).length;

    const totalServices = services.length;
    const productCount = services.filter((s) => s.category === 'produk').length;
    const serviceCount = services.filter((s) => s.category === 'layanan').length;

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(2))
        : 0;

    // Rekomendasi berdasarkan hasil penilaian (Layak terlebih dahulu), total_score, dan avg_rating
    const recommendedShops = [...shops]
      .sort((a, b) => {
        const aElig = a.eligibility === 'Layak' ? 1 : 0;
        const bElig = b.eligibility === 'Layak' ? 1 : 0;
        if (bElig !== aElig) return bElig - aElig;
        const scoreDiff = (b.total_score ?? 0) - (a.total_score ?? 0);
        if (scoreDiff !== 0) return scoreDiff;
        return (b.avg_rating ?? 0) - (a.avg_rating ?? 0);
      })
      .slice(0, 3);

    const latestShops = [...shops].sort((a, b) => b.shop_id - a.shop_id);

    res.json({
      data: {
        totalShops,
        eligibleCount,
        lessEligibleCount,
        unassessedCount,
        totalServices,
        productCount,
        serviceCount,
        totalReviews,
        averageRating,
        recommendedShops,
        latestShops,
        databaseMode: mysqlConnected ? 'mysql' : 'sql_seeded_runtime',
      },
    });
  } catch (err) {
    console.error('getDashboardStats error:', err);
    res.status(500).json({ error: 'Gagal memuat statistik dashboard.' });
  }
}

export async function getDashboardAssessments(_req: Request, res: Response): Promise<void> {
  try {
    const assessments = await repository.listAssessments();
    res.json({ data: assessments });
  } catch (err) {
    console.error('getDashboardAssessments error:', err);
    res.status(500).json({ error: 'Gagal memuat data grafik penilaian.' });
  }
}
