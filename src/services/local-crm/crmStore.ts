import { z } from 'zod';
import { INITIAL_QUICK_REPLIES } from '@/src/data/demoData';
import type {
  CrmBackupPayload,
  LocalBooking,
  LocalClient,
  QuickReplyTemplate,
} from '@/src/types';

export const CLIENTS_KEY = 'mijmary_crm_clients_v1';
export const BOOKINGS_KEY = 'mijmary_crm_bookings_v1';
export const QUICK_REPLIES_KEY = 'mijmary_crm_quick_replies_v1';
export const LAST_BACKUP_KEY = 'mijmary_crm_last_backup_at';
export const BOOKING_COOLDOWN_KEY = 'mijmary_booking_last_sent_ms';
export const BOOKING_DEVICE_KEY = 'mijmary_booking_device_id';

const clientSchema = z.object({
  id: z.string().min(1).max(128),
  fullName: z.string().min(1).max(120),
  phone: z.string().min(3).max(32),
  telegram: z.string().max(64).optional(),
  notes: z.string().max(2000).default(''),
  totalVisits: z.number().int().min(0).max(10000).default(0),
  lastVisitDate: z.string().max(32).nullable().default(null),
  createdAt: z.string().min(1).max(64),
  updatedAt: z.string().min(1).max(64),
});

const bookingSchema = z.object({
  id: z.string().min(1).max(128),
  clientId: z.string().max(128).optional(),
  clientName: z.string().min(1).max(120),
  clientPhone: z.string().min(3).max(32),
  serviceId: z.string().max(128).default(''),
  serviceName: z.string().min(1).max(150),
  servicePrice: z.number().min(0).max(500000).default(0),
  durationMinutes: z.number().int().min(10).max(720).default(60),
  masterId: z.string().max(128).default(''),
  masterName: z.string().max(120).default(''),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{1,2}:\d{2}$/),
  confirmedTime: z.string().max(16).optional(),
  status: z.enum(['new', 'contacted', 'waiting', 'confirmed', 'completed', 'cancelled', 'no_show']),
  notes: z.string().max(2000).default(''),
  source: z.enum(['telegram_manual', 'phone', 'walk_in']).default('telegram_manual'),
  createdAt: z.string().min(1).max(64),
  updatedAt: z.string().min(1).max(64),
});

const quickReplySchema = z.object({
  id: z.string().min(1).max(128),
  title: z.string().min(1).max(120),
  category: z.enum(['greeting', 'clarification', 'scheduling', 'confirmation', 'follow_up']),
  body: z.string().min(1).max(2000),
  updatedAt: z.string().min(1).max(64),
});

const backupSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string().min(1),
  source: z.literal('mijmary-rose-local-crm'),
  clients: z.array(clientSchema).max(5000),
  bookings: z.array(bookingSchema).max(10000),
  quickReplies: z.array(quickReplySchema).max(500).default([]),
});

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      throw new Error('Память браузера заполнена (localStorage quota exceeded). Экспортируйте резервную копию и удалите старые записи.');
    }
    throw new Error('Не удалось сохранить данные в локальное хранилище браузера.');
  }
}

export function loadLocalClients(): LocalClient[] {
  const data = safeReadJson<unknown[]>(CLIENTS_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.filter((item): item is LocalClient => clientSchema.safeParse(item).success);
}

export function saveLocalClients(clients: LocalClient[]): void {
  safeWriteJson(CLIENTS_KEY, clients);
}

export function loadLocalBookings(): LocalBooking[] {
  const data = safeReadJson<unknown[]>(BOOKINGS_KEY, []);
  if (!Array.isArray(data)) return [];
  return data.filter((item): item is LocalBooking => bookingSchema.safeParse(item).success);
}

export function saveLocalBookings(bookings: LocalBooking[]): void {
  safeWriteJson(BOOKINGS_KEY, bookings);
}

export function loadQuickReplies(): QuickReplyTemplate[] {
  const data = safeReadJson<unknown[] | null>(QUICK_REPLIES_KEY, null);
  if (!Array.isArray(data) || data.length === 0) {
    return INITIAL_QUICK_REPLIES;
  }
  const valid = data.filter((item): item is QuickReplyTemplate => quickReplySchema.safeParse(item).success);
  return valid.length > 0 ? valid : INITIAL_QUICK_REPLIES;
}

export function saveQuickReplies(templates: QuickReplyTemplate[]): void {
  safeWriteJson(QUICK_REPLIES_KEY, templates);
}

export function getLastBackupAt(): string | null {
  try {
    return localStorage.getItem(LAST_BACKUP_KEY);
  } catch {
    return null;
  }
}

export function buildCrmBackup(): CrmBackupPayload {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    source: 'mijmary-rose-local-crm',
    clients: loadLocalClients(),
    bookings: loadLocalBookings(),
    quickReplies: loadQuickReplies(),
  };
}

export function markBackupCompleted(): void {
  try {
    localStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString());
  } catch {
    // Ignore optional timestamp write failure
  }
}

export interface ParsedBackupPreview {
  valid: boolean;
  error?: string;
  payload?: CrmBackupPayload;
  duplicateClients: number;
  duplicateBookings: number;
}

export function validateAndPreviewBackup(rawJson: string): ParsedBackupPreview {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { valid: false, error: 'Файл не является корректным JSON.', duplicateClients: 0, duplicateBookings: 0 };
  }

  const result = backupSchema.safeParse(parsed);
  if (!result.success) {
    return {
      valid: false,
      error: 'Структура файла не соответствует формату резервной копии MijMary Rose CRM (v1).',
      duplicateClients: 0,
      duplicateBookings: 0,
    };
  }

  const existingClients = loadLocalClients();
  const existingPhones = new Set(existingClients.map((c) => c.phone.replace(/\D/g, '')));
  const existingClientIds = new Set(existingClients.map((c) => c.id));

  const existingBookings = loadLocalBookings();
  const existingBookingIds = new Set(existingBookings.map((b) => b.id));

  const duplicateClients = result.data.clients.filter(
    (c) => existingClientIds.has(c.id) || existingPhones.has(c.phone.replace(/\D/g, '')),
  ).length;
  const duplicateBookings = result.data.bookings.filter((b) => existingBookingIds.has(b.id)).length;

  return {
    valid: true,
    payload: result.data,
    duplicateClients,
    duplicateBookings,
  };
}

export function restoreCrmBackup(payload: CrmBackupPayload, mode: 'merge' | 'replace'): void {
  if (mode === 'replace') {
    saveLocalClients(payload.clients);
    saveLocalBookings(payload.bookings);
    if (payload.quickReplies.length > 0) {
      saveQuickReplies(payload.quickReplies);
    }
    return;
  }

  const currentClients = loadLocalClients();
  const clientById = new Map(currentClients.map((c) => [c.id, c]));
  for (const incoming of payload.clients) {
    clientById.set(incoming.id, incoming);
  }
  saveLocalClients(Array.from(clientById.values()));

  const currentBookings = loadLocalBookings();
  const bookingById = new Map(currentBookings.map((b) => [b.id, b]));
  for (const incoming of payload.bookings) {
    bookingById.set(incoming.id, incoming);
  }
  saveLocalBookings(Array.from(bookingById.values()));

  if (payload.quickReplies.length > 0) {
    const currentQr = loadQuickReplies();
    const qrById = new Map(currentQr.map((q) => [q.id, q]));
    for (const incoming of payload.quickReplies) {
      qrById.set(incoming.id, incoming);
    }
    saveQuickReplies(Array.from(qrById.values()));
  }
}

export function getOrCreateDeviceKey(): string {
  try {
    let existing = localStorage.getItem(BOOKING_DEVICE_KEY);
    if (!existing) {
      existing = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(BOOKING_DEVICE_KEY, existing);
    }
    return existing;
  } catch {
    return 'default';
  }
}

export function getBookingCooldownRemainingSec(cooldownMs = 60_000): number {
  try {
    const last = Number(localStorage.getItem(BOOKING_COOLDOWN_KEY) || '0');
    if (!last || Number.isNaN(last)) return 0;
    const remaining = last + cooldownMs - Date.now();
    return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
  } catch {
    return 0;
  }
}

export function recordBookingRequestTimestamp(): void {
  try {
    localStorage.setItem(BOOKING_COOLDOWN_KEY, String(Date.now()));
  } catch {
    // Ignore storage unavailability
  }
}
