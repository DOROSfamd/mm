import type { LocalBooking, LocalizedText, MasterAvailability, SupportedLocale } from '@/src/types';

export const AUTHORIZED_OWNER_EMAIL = 'admin@mm.tj';
export const OFFICIAL_LOGO_URL = 'https://i.ibb.co/0pSqyp04/IMG-6957.png';
export const DEFAULT_TELEGRAM_HANDLE = 'LordFrontend';
export const DEFAULT_MAPS_URL = 'https://maps.app.goo.gl/YnQy9dabQuHXtEb38';
export const BOOKING_COOLDOWN_MS = 60_000;

export function pickText(value: LocalizedText | undefined | null, locale: SupportedLocale): string {
  if (!value) return '';
  return value[locale] || value.ru || value.en || value.tj || '';
}

export function formatPriceTjs(amount: number, locale: SupportedLocale = 'ru'): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'ru-RU').format(safe);
  return `${formatted} TJS`;
}

export function formatDuration(minutes: number, locale: SupportedLocale): string {
  const safe = Math.max(0, Math.round(minutes));
  if (safe < 60) {
    if (locale === 'en') return `${safe} min`;
    if (locale === 'tj') return `${safe} дақ`;
    return `${safe} мин`;
  }
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (locale === 'en') return m ? `${h} h ${m} min` : `${h} h`;
  if (locale === 'tj') return m ? `${h} соат ${m} дақ` : `${h} соат`;
  return m ? `${h} ч ${m} мин` : `${h} ч`;
}

export function normalizeTajikPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('992')) {
    return `+${digits.slice(0, 12)}`;
  }
  if (digits.length <= 9) {
    return `+992${digits}`;
  }
  return `+${digits.slice(0, 15)}`;
}

export function formatTajikPhoneDisplay(raw: string): string {
  const normalized = normalizeTajikPhone(raw);
  const digits = normalized.replace(/\D/g, '');
  if (digits.startsWith('992') && digits.length === 12) {
    const rest = digits.slice(3);
    return `+992 ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5, 7)} ${rest.slice(7, 9)}`;
  }
  return normalized || raw.trim();
}

export function isValidTajikPhone(raw: string): boolean {
  const digits = normalizeTajikPhone(raw).replace(/\D/g, '');
  return /^992\d{9}$/.test(digits);
}

export function toTelHref(raw: string): string {
  const normalized = normalizeTajikPhone(raw);
  return normalized ? `tel:${normalized}` : '';
}

export function toWhatsAppHref(raw: string, text?: string): string {
  const digits = normalizeTajikPhone(raw).replace(/\D/g, '');
  if (!digits) return '';
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function sanitizeTelegramHandle(handle: string): string {
  const cleaned = handle.trim().replace(/^https?:\/\/(www\.)?t\.me\//i, '').replace(/^@+/, '');
  return cleaned.replace(/[^a-zA-Z0-9_]/g, '') || DEFAULT_TELEGRAM_HANDLE;
}

export function buildTelegramBookingUrl(handle: string, message: string): string {
  const cleanHandle = sanitizeTelegramHandle(handle);
  return `https://t.me/${cleanHandle}?text=${encodeURIComponent(message)}`;
}

export function isSafeHttpOrLocalUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidPrice(price: number): boolean {
  return Number.isFinite(price) && price >= 0 && price <= 500_000;
}

export function isValidDuration(minutes: number): boolean {
  return Number.isInteger(minutes) && minutes >= 10 && minutes <= 720;
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh',
    з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
    п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
    ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu',
    я: 'ya', ӣ: 'i', ӯ: 'u', қ: 'q', ғ: 'g', ҷ: 'j', ҳ: 'h',
  };
  return input
    .toLowerCase()
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function timeToMinutes(hhmm: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return -1;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return -1;
  return h * 60 + m;
}

export function getWeekdayKey(dateStr: string): 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun' | null {
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  const map: Array<'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'> = [
    'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat',
  ];
  return map[parsed.getDay()];
}

export interface ConflictResult {
  hasConflict: boolean;
  reason?: 'day_off' | 'outside_hours' | 'during_break' | 'overlap';
  conflictingBooking?: LocalBooking;
}

export function detectBookingConflict(params: {
  date: string;
  time: string;
  durationMinutes: number;
  masterId: string;
  existingBookings: LocalBooking[];
  excludeBookingId?: string;
  availability?: MasterAvailability;
}): ConflictResult {
  const { date, time, durationMinutes, masterId, existingBookings, excludeBookingId, availability } = params;
  const start = timeToMinutes(time);
  const end = start + durationMinutes;
  if (start < 0 || durationMinutes <= 0) {
    return { hasConflict: false };
  }

  if (availability) {
    if (availability.daysOff.includes(date)) {
      return { hasConflict: true, reason: 'day_off' };
    }
    const dayKey = getWeekdayKey(date);
    if (dayKey) {
      const day = availability.workingHours[dayKey];
      if (!day || !day.enabled) {
        return { hasConflict: true, reason: 'day_off' };
      }
      const workStart = timeToMinutes(day.start);
      const workEnd = timeToMinutes(day.end);
      if (workStart >= 0 && workEnd > workStart && (start < workStart || end > workEnd)) {
        return { hasConflict: true, reason: 'outside_hours' };
      }
      if (day.breakStart && day.breakEnd) {
        const bStart = timeToMinutes(day.breakStart);
        const bEnd = timeToMinutes(day.breakEnd);
        if (bStart >= 0 && bEnd > bStart && start < bEnd && end > bStart) {
          return { hasConflict: true, reason: 'during_break' };
        }
      }
    }
    for (const block of availability.unavailablePeriods) {
      if (block.date === date) {
        const uStart = timeToMinutes(block.start);
        const uEnd = timeToMinutes(block.end);
        if (uStart >= 0 && uEnd > uStart && start < uEnd && end > uStart) {
          return { hasConflict: true, reason: 'outside_hours' };
        }
      }
    }
  }

  for (const booking of existingBookings) {
    if (excludeBookingId && booking.id === excludeBookingId) continue;
    if (booking.masterId !== masterId) continue;
    if (booking.date !== date) continue;
    if (booking.status === 'cancelled' || booking.status === 'no_show') continue;

    const existingStart = timeToMinutes(booking.confirmedTime || booking.time);
    const existingEnd = existingStart + Math.max(15, booking.durationMinutes);
    if (existingStart >= 0 && start < existingEnd && end > existingStart) {
      return {
        hasConflict: true,
        reason: 'overlap',
        conflictingBooking: booking,
      };
    }
  }

  return { hasConflict: false };
}

export function interpolateTemplate(
  template: string,
  variables: Partial<Record<'client_name' | 'service' | 'master' | 'date' | 'time' | 'price' | 'salon_name', string>>,
): string {
  return template.replace(/\{(client_name|service|master|date|time|price|salon_name)\}/g, (match, key) => {
    const val = variables[key as keyof typeof variables];
    return typeof val === 'string' && val.trim() ? val.trim() : match;
  });
}

export function generateSafeId(prefix = 'id'): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildBookingTelegramMessage(params: {
  locale: SupportedLocale;
  serviceName: string;
  priceText: string;
  durationText: string;
  masterName: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  comment?: string;
  building?: string;
}): string {
  const { locale, serviceName, priceText, durationText, masterName, date, time, clientName, clientPhone, comment, building } = params;
  const locationLine = building || 'Худжанд, Rudaki Plaza';

  if (locale === 'en') {
    return [
      'Hello! I would like to request an appointment at MijMary Rose Beauty Studio.',
      '',
      `Location: ${locationLine}`,
      `Service: ${serviceName} (${priceText}, ${durationText})`,
      `Specialist: ${masterName}`,
      `Preferred date: ${date}`,
      `Preferred time: ${time}`,
      `Name: ${clientName}`,
      `Phone: ${clientPhone}`,
      comment ? `Note: ${comment}` : null,
      '',
      'Please confirm available time.',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (locale === 'tj') {
    return [
      'Салом! Мехоҳам ба MijMary Rose Beauty Studio номнавис шавам.',
      '',
      `Суроға: ${locationLine}`,
      `Хизматрасонӣ: ${serviceName} (${priceText}, ${durationText})`,
      `Усто: ${masterName}`,
      `Санаи дилхоҳ: ${date}`,
      `Вақти дилхоҳ: ${time}`,
      `Ном: ${clientName}`,
      `Телефон: ${clientPhone}`,
      comment ? `Эзоҳ: ${comment}` : null,
      '',
      'Лутфан вақти озодро тасдиқ кунед.',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    'Здравствуйте! Хочу оставить заявку на запись в MijMary Rose Beauty Studio.',
    '',
    `Адрес: ${locationLine}`,
    `Услуга: ${serviceName} (${priceText}, ${durationText})`,
    `Мастер: ${masterName}`,
    `Желаемая дата: ${date}`,
    `Желаемое время: ${time}`,
    `Имя: ${clientName}`,
    `Телефон: ${clientPhone}`,
    comment ? `Комментарий: ${comment}` : null,
    '',
    'Пожалуйста, подтвердите свободное время.',
  ]
    .filter(Boolean)
    .join('\n');
}
