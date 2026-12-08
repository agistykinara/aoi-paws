import crypto from 'node:crypto';
import { Request, Response } from 'express';
import { localStore } from '../config/localStore.ts';
import { repository } from '../config/repository.ts';

function parseId(raw: string | string[] | undefined): number | null {
  const str = Array.isArray(raw) ? raw[0] : raw;
  const num = Number(str);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export function listAllDeliveryChats(_req: Request, res: Response): void {
  const threads = localStore.deliveryChats
    .slice()
    .reverse()
    .map(({ chat_secret: _secret, ...rest }) => rest);
  res.json({ data: threads });
}

export async function createDeliveryChat(req: Request, res: Response): Promise<void> {
  const { sender_name, sender_email, whatsapp_number, shop_id, message } = req.body ?? {};

  if (typeof sender_name !== 'string' || sender_name.trim().length < 2) {
    res.status(400).json({ error: 'Nama pengirim minimal 2 karakter.' });
    return;
  }
  if (typeof whatsapp_number !== 'string' || whatsapp_number.trim().length < 8) {
    res.status(400).json({ error: 'Nomor WhatsApp wajib diisi dengan benar.' });
    return;
  }
  if (typeof message !== 'string' || !message.trim()) {
    res.status(400).json({ error: 'Pesan atau daftar kebutuhan hewan peliharaan wajib diisi.' });
    return;
  }

  let resolvedShopId: number | null = null;
  let resolvedShopName: string | null = null;
  if (shop_id !== undefined && shop_id !== null && shop_id !== '') {
    const parsedShopId = Number(shop_id);
    if (!Number.isInteger(parsedShopId) || parsedShopId <= 0) {
      res.status(400).json({ error: 'Pilihan pet shop tidak valid.' });
      return;
    }
    const shop = await repository.getShopById(parsedShopId);
    if (!shop) {
      res.status(404).json({ error: 'Pet shop yang dipilih tidak ditemukan.' });
      return;
    }
    resolvedShopId = shop.shop_id;
    resolvedShopName = shop.shop_name;
  }

  const now = new Date().toISOString();
  const chat_secret = crypto.randomBytes(16).toString('hex');
  const thread = {
    thread_id: localStore.counters.delivery_thread_id++,
    chat_secret,
    sender_name: sender_name.trim(),
    sender_email: typeof sender_email === 'string' && sender_email.trim() ? sender_email.trim().toLowerCase() : null,
    whatsapp_number: whatsapp_number.trim(),
    shop_id: resolvedShopId,
    shop_name: resolvedShopName,
    status: 'Menunggu' as const,
    created_at: now,
    messages: [
      {
        message_id: localStore.counters.delivery_message_id++,
        sender: 'user' as const,
        text: message.trim(),
        created_at: now,
      },
    ],
  };

  localStore.deliveryChats.push(thread);
  res.status(201).json({ data: thread });
}

export function getDeliveryChatThread(req: Request, res: Response): void {
  const threadId = parseId(req.params.id);
  const key = typeof req.query.key === 'string' ? req.query.key : '';
  if (!threadId || !key) {
    res.status(400).json({ error: 'Parameter percakapan tidak valid.' });
    return;
  }

  const thread = localStore.deliveryChats.find((t) => t.thread_id === threadId);
  if (!thread || thread.chat_secret !== key) {
    res.status(404).json({ error: 'Percakapan tidak ditemukan.' });
    return;
  }

  const { chat_secret: _secret, ...safeThread } = thread;
  res.json({ data: safeThread });
}

export function addUserDeliveryMessage(req: Request, res: Response): void {
  const threadId = parseId(req.params.id);
  const { key, text } = req.body ?? {};
  if (!threadId || typeof key !== 'string' || !key) {
    res.status(400).json({ error: 'Sesi percakapan tidak valid.' });
    return;
  }
  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
    return;
  }

  const thread = localStore.deliveryChats.find((t) => t.thread_id === threadId);
  if (!thread || thread.chat_secret !== key) {
    res.status(404).json({ error: 'Percakapan tidak ditemukan.' });
    return;
  }

  const msg = {
    message_id: localStore.counters.delivery_message_id++,
    sender: 'user' as const,
    text: text.trim(),
    created_at: new Date().toISOString(),
  };
  thread.messages.push(msg);

  const { chat_secret: _secret, ...safeThread } = thread;
  res.status(201).json({ data: safeThread });
}

export function addAdminDeliveryReply(req: Request, res: Response): void {
  const threadId = parseId(req.params.id);
  const { text } = req.body ?? {};
  if (!threadId) {
    res.status(400).json({ error: 'ID percakapan tidak valid.' });
    return;
  }
  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Balasan admin tidak boleh kosong.' });
    return;
  }

  const thread = localStore.deliveryChats.find((t) => t.thread_id === threadId);
  if (!thread) {
    res.status(404).json({ error: 'Percakapan tidak ditemukan.' });
    return;
  }

  const msg = {
    message_id: localStore.counters.delivery_message_id++,
    sender: 'admin' as const,
    text: text.trim(),
    created_at: new Date().toISOString(),
  };
  thread.messages.push(msg);
  if (thread.status === 'Menunggu') {
    thread.status = 'Diproses';
  }

  const { chat_secret: _secret, ...safeThread } = thread;
  res.status(201).json({ data: safeThread });
}

export function updateDeliveryChatStatus(req: Request, res: Response): void {
  const threadId = parseId(req.params.id);
  const { status } = req.body ?? {};
  if (!threadId) {
    res.status(400).json({ error: 'ID percakapan tidak valid.' });
    return;
  }
  if (status !== 'Menunggu' && status !== 'Diproses' && status !== 'Selesai') {
    res.status(400).json({ error: 'Status tidak valid.' });
    return;
  }

  const thread = localStore.deliveryChats.find((t) => t.thread_id === threadId);
  if (!thread) {
    res.status(404).json({ error: 'Percakapan tidak ditemukan.' });
    return;
  }

  thread.status = status;
  const { chat_secret: _secret, ...safeThread } = thread;
  res.json({ data: safeThread });
}
