import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { env } from '../config/env.ts';
import { localStore } from '../config/localStore.ts';
import { repository } from '../config/repository.ts';
import { AuthenticatedRequest, signToken } from '../middlewares/auth.ts';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isSafeAvatarUrl(url: string): boolean {
  if (url.startsWith('/src/assets/images/')) return true;
  if (/^https:\/\/[^\s]+$/i.test(url)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(url)) return true;
  return false;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function registerUser(req: Request, res: Response): Promise<void> {
  const { username, email, password } = req.body ?? {};
  if (typeof username !== 'string' || username.trim().length < 2) {
    res.status(400).json({ error: 'Username minimal 2 karakter.' });
    return;
  }
  if (typeof email !== 'string' || !isValidEmail(email.trim())) {
    res.status(400).json({ error: 'Format email tidak valid.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 6) {
    res.status(400).json({ error: 'Password minimal 6 karakter.' });
    return;
  }

  try {
    const existing = await repository.findUserByEmail(email.trim());
    if (existing) {
      res.status(409).json({ error: 'Email sudah terdaftar.' });
      return;
    }

    const password_hash = await bcrypt.hash(password, 10);
    const created = await repository.createUser({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password_hash,
    });

    const extra = repository.getUserProfileExtra(created.user_id);
    const tokenPayload = {
      user_id: created.user_id,
      username: created.username,
      email: created.email,
      role: 'user' as const,
    };
    const token = signToken(tokenPayload);
    res.status(201).json({
      token,
      user: { ...tokenPayload, full_name: extra.full_name, avatar_url: extra.avatar_url },
    });
  } catch (err) {
    console.error('registerUser error:', err);
    res.status(500).json({ error: 'Gagal mendaftarkan akun pengguna.' });
  }
}

export async function loginUser(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    res.status(400).json({ error: 'Email dan password wajib diisi.' });
    return;
  }

  try {
    const user = await repository.findUserByEmail(email.trim());
    if (!user) {
      res.status(401).json({ error: 'Email atau password salah.' });
      return;
    }
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Email atau password salah.' });
      return;
    }

    // Tabel users belum memiliki kolom role; akun tabel users otomatis berperan sebagai user biasa.
    const extra = repository.getUserProfileExtra(user.user_id);
    const tokenPayload = {
      user_id: user.user_id,
      username: user.username,
      email: user.email,
      role: 'user' as const,
    };
    const token = signToken(tokenPayload);
    res.json({
      token,
      user: { ...tokenPayload, full_name: extra.full_name, avatar_url: extra.avatar_url },
    });
  } catch (err) {
    console.error('loginUser error:', err);
    res.status(500).json({ error: 'Gagal memproses login.' });
  }
}

export function getAdminStatus(_req: Request, res: Response): void {
  const envConfigured = Boolean(env.adminEmail && env.adminPassword);
  const claimed = Boolean(localStore.claimedAdmin);
  res.json({
    envConfigured,
    claimed,
    readyForLogin: envConfigured || claimed,
    schemaNotice:
      'Struktur tabel users pada database saat ini belum memiliki kolom role. Untuk menjaga keamanan tanpa mengubah struktur tabel SQL sebelum disetujui, autentikasi Admin dibatasi melalui kredensial khusus Admin (ADMIN_EMAIL/ADMIN_PASSWORD atau klaim admin awal) dan tidak diberikan kepada akun user umum.',
  });
}

export async function setupAdmin(req: Request, res: Response): Promise<void> {
  if (env.adminEmail && env.adminPassword) {
    res.status(403).json({ error: 'Konfigurasi admin sudah dikunci melalui environment server.' });
    return;
  }
  if (localStore.claimedAdmin) {
    res.status(403).json({ error: 'Akun admin awal sudah dibuat. Silakan login menggunakan akun admin tersebut.' });
    return;
  }

  const { username, email, password } = req.body ?? {};
  if (typeof email !== 'string' || !isValidEmail(email.trim())) {
    res.status(400).json({ error: 'Format email admin tidak valid.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 8) {
    res.status(400).json({ error: 'Password admin minimal 8 karakter.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const displayName = typeof username === 'string' && username.trim() ? username.trim() : 'Admin AOI PAWS';

  try {
    const password_hash = await bcrypt.hash(password, 10);
    localStore.claimedAdmin = {
      email: normalizedEmail,
      username: displayName,
      password_hash,
    };

    const adminPayload = {
      user_id: 0,
      username: displayName,
      email: normalizedEmail,
      role: 'admin' as const,
    };
    const token = signToken(adminPayload);
    res.status(201).json({ token, user: adminPayload });
  } catch (err) {
    console.error('setupAdmin error:', err);
    res.status(500).json({ error: 'Gagal membuat kredensial admin awal.' });
  }
}

export async function loginAdmin(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    res.status(400).json({ error: 'Email dan password wajib diisi.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (env.adminEmail && env.adminPassword) {
    if (!safeEqual(normalizedEmail, env.adminEmail) || !safeEqual(password, env.adminPassword)) {
      res.status(401).json({ error: 'Kredensial admin tidak valid.' });
      return;
    }
    const adminPayload = {
      user_id: 0,
      username: 'Admin AOI PAWS',
      email: env.adminEmail,
      role: 'admin' as const,
    };
    const token = signToken(adminPayload);
    res.json({ token, user: adminPayload });
    return;
  }

  if (!localStore.claimedAdmin) {
    res.status(400).json({
      error: 'Kredensial admin belum diatur. Silakan selesaikan pengaturan admin awal terlebih dahulu.',
    });
    return;
  }

  if (normalizedEmail !== localStore.claimedAdmin.email) {
    res.status(401).json({ error: 'Email atau password admin salah.' });
    return;
  }

  const valid = await bcrypt.compare(password, localStore.claimedAdmin.password_hash);
  if (!valid) {
    res.status(401).json({ error: 'Email atau password admin salah.' });
    return;
  }

  const adminPayload = {
    user_id: 0,
    username: localStore.claimedAdmin.username,
    email: localStore.claimedAdmin.email,
    role: 'admin' as const,
  };
  const token = signToken(adminPayload);
  res.json({ token, user: adminPayload });
}

export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Belum terautentikasi.' });
    return;
  }
  if (req.user.user_id > 0) {
    const dbUser = await repository.findUserById(req.user.user_id);
    const extra = repository.getUserProfileExtra(req.user.user_id);
    if (dbUser) {
      res.json({
        user: {
          user_id: dbUser.user_id,
          username: dbUser.username,
          email: dbUser.email,
          role: 'user' as const,
          full_name: extra.full_name,
          avatar_url: extra.avatar_url,
        },
      });
      return;
    }
  }
  res.json({ user: req.user });
}

export async function getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  await getMe(req, res);
}

export async function updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user || req.user.user_id <= 0 || req.user.role !== 'user') {
    res.status(403).json({ error: 'Pembaruan profil tersedia untuk akun pengunjung yang login.' });
    return;
  }

  const { username, full_name, avatar_url } = req.body ?? {};
  if (typeof username !== 'string' || username.trim().length < 2 || username.trim().length > 100) {
    res.status(400).json({ error: 'Username harus antara 2 hingga 100 karakter.' });
    return;
  }

  let cleanFullName: string | null = null;
  if (full_name !== undefined && full_name !== null && String(full_name).trim() !== '') {
    const trimmed = String(full_name).trim();
    if (trimmed.length > 120) {
      res.status(400).json({ error: 'Nama lengkap maksimal 120 karakter.' });
      return;
    }
    cleanFullName = trimmed;
  }

  let cleanAvatarUrl: string | null = null;
  if (avatar_url !== undefined && avatar_url !== null && String(avatar_url).trim() !== '') {
    const trimmedUrl = String(avatar_url).trim();
    if (trimmedUrl.length > 1400000 || !isSafeAvatarUrl(trimmedUrl)) {
      res.status(400).json({ error: 'Format foto profil tidak valid atau ukuran gambar terlalu besar.' });
      return;
    }
    cleanAvatarUrl = trimmedUrl;
  }

  try {
    const updated = await repository.updateUserProfile(req.user.user_id, {
      username: username.trim(),
      full_name: cleanFullName,
      avatar_url: cleanAvatarUrl,
    });
    if (!updated) {
      res.status(404).json({ error: 'Akun pengguna tidak ditemukan.' });
      return;
    }

    const tokenPayload = {
      user_id: updated.user_id,
      username: updated.username,
      email: updated.email,
      role: 'user' as const,
    };
    const token = signToken(tokenPayload);
    res.json({
      token,
      user: {
        ...tokenPayload,
        full_name: updated.full_name,
        avatar_url: updated.avatar_url,
      },
    });
  } catch (err) {
    console.error('updateProfile error:', err);
    res.status(500).json({ error: 'Gagal memperbarui profil pengguna.' });
  }
}
