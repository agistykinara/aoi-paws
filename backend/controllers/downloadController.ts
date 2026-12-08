import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

interface DownloadEntry {
  filename: string;
  contentType: string;
}

const ALLOWLISTED_DATABASE_FILES: Record<string, DownloadEntry> = {
  zip: {
    filename: 'aoi_paws_sql.zip',
    contentType: 'application/zip',
  },
  'complete-sql': {
    filename: 'aoi_paws_complete.sql',
    contentType: 'application/sql; charset=utf-8',
  },
  'base-sql': {
    filename: 'petshop.sql',
    contentType: 'application/sql; charset=utf-8',
  },
};

const DATABASE_DIR = path.resolve(process.cwd(), 'database');

export function downloadDatabaseFile(req: Request, res: Response): void {
  const fileKey = String(req.params.fileKey || '').trim();
  const entry = Object.prototype.hasOwnProperty.call(ALLOWLISTED_DATABASE_FILES, fileKey)
    ? ALLOWLISTED_DATABASE_FILES[fileKey]
    : null;

  if (!entry) {
    res.status(404).json({ error: 'File unduhan tidak ditemukan.' });
    return;
  }

  const resolvedPath = path.resolve(DATABASE_DIR, entry.filename);
  if (!resolvedPath.startsWith(DATABASE_DIR + path.sep)) {
    res.status(403).json({ error: 'Akses file ditolak.' });
    return;
  }

  if (!fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: 'File belum tersedia di server.' });
    return;
  }

  res.setHeader('Content-Type', entry.contentType);
  res.setHeader('Content-Disposition', `attachment; filename="${entry.filename}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(resolvedPath);
}
