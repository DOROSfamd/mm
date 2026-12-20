import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildTelegramBookingUrl,
  detectBookingConflict,
  formatPriceTjs,
  formatTajikPhoneDisplay,
  interpolateTemplate,
  isSafeHttpOrLocalUrl,
  isValidDuration,
  isValidPrice,
  isValidTajikPhone,
  normalizeTajikPhone,
  pickText,
  sanitizeTelegramHandle,
  slugify,
} from '../src/utils/validators.ts';
import type { LocalBooking } from '../src/types/index.ts';
import { DEFAULT_AVAILABILITY } from '../src/data/demoData.ts';

test('Tajikistan phone normalization and validation', () => {
  assert.equal(normalizeTajikPhone('92 123 45 67'), '+992921234567');
  assert.equal(normalizeTajikPhone('+992 (92) 123-45-67'), '+992921234567');
  assert.equal(formatTajikPhoneDisplay('921234567'), '+992 92 123 45 67');
  assert.equal(isValidTajikPhone('+992 92 123 45 67'), true);
  assert.equal(isValidTajikPhone('+992 123'), false);
  assert.equal(isValidTajikPhone(''), false);
});

test('Price and duration validation', () => {
  assert.equal(isValidPrice(0), true);
  assert.equal(isValidPrice(250), true);
  assert.equal(isValidPrice(-10), false);
  assert.equal(isValidPrice(Number.NaN), false);
  assert.equal(isValidDuration(60), true);
  assert.equal(isValidDuration(5), false);
  assert.equal(isValidDuration(900), false);
  assert.equal(isValidDuration(45.5), false);
  assert.match(formatPriceTjs(450, 'ru'), /450.*TJS/);
});

test('Safe URL validation blocks javascript/data/traversal schemes', () => {
  assert.equal(isSafeHttpOrLocalUrl('https://i.ibb.co/0pSqyp04/IMG-6957.png'), true);
  assert.equal(isSafeHttpOrLocalUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isSafeHttpOrLocalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpOrLocalUrl('data:text/html,<script>'), false);
  assert.equal(isSafeHttpOrLocalUrl('//evil.com/x.png'), false);
  assert.equal(isSafeHttpOrLocalUrl('/../etc/passwd'), false);
});

test('Telegram URL builder encodes message safely', () => {
  assert.equal(sanitizeTelegramHandle('@LordFrontend'), 'LordFrontend');
  assert.equal(sanitizeTelegramHandle('https://t.me/LordFrontend'), 'LordFrontend');
  const url = buildTelegramBookingUrl('@LordFrontend', 'Привет! Хочу записаться');
  assert.ok(url.startsWith('https://t.me/LordFrontend?text='));
  assert.ok(url.includes(encodeURIComponent('Привет!')));
});

test('Quick reply template interpolation', () => {
  const result = interpolateTemplate(
    'Здравствуйте, {client_name}! {service} у {master} на {date} в {time}, {price} ({salon_name}).',
    {
      client_name: 'Мадина',
      service: 'Укладка',
      master: 'Нилуфар',
      date: '2026-12-22',
      time: '14:00',
      price: '220 TJS',
      salon_name: 'MijMary Rose',
    },
  );
  assert.equal(result, 'Здравствуйте, Мадина! Укладка у Нилуфар на 2026-12-22 в 14:00, 220 TJS (MijMary Rose).');
});

test('Translation picker and Cyrillic slugify', () => {
  const value = { ru: 'Укладка', tj: 'Ороиш', en: 'Styling' };
  assert.equal(pickText(value, 'ru'), 'Укладка');
  assert.equal(pickText(value, 'tj'), 'Ороиш');
  assert.equal(pickText(value, 'en'), 'Styling');
  assert.equal(slugify('Окрашивание волос'), 'okrashivanie-volos');
});

test('Booking conflict detection respects overlap, breaks, and days off', () => {
  const existing: LocalBooking[] = [
    {
      id: 'bk-1',
      clientName: 'Тест',
      clientPhone: '+992 92 111 11 11',
      serviceId: 'srv-1',
      serviceName: 'Укладка',
      servicePrice: 220,
      durationMinutes: 60,
      masterId: 'master-1',
      masterName: 'Мадина',
      date: '2026-12-22', // Tuesday
      time: '10:00',
      status: 'confirmed',
      notes: '',
      source: 'telegram_manual',
      createdAt: '2026-12-20T00:00:00Z',
      updatedAt: '2026-12-20T00:00:00Z',
    },
  ];

  // Overlap with existing 10:00–11:00
  const overlap = detectBookingConflict({
    date: '2026-12-22',
    time: '10:30',
    durationMinutes: 60,
    masterId: 'master-1',
    existingBookings: existing,
    availability: DEFAULT_AVAILABILITY,
  });
  assert.equal(overlap.hasConflict, true);
  assert.equal(overlap.reason, 'overlap');

  // Inside break 13:00–14:00
  const brk = detectBookingConflict({
    date: '2026-12-22',
    time: '12:45',
    durationMinutes: 45,
    masterId: 'master-1',
    existingBookings: existing,
    availability: DEFAULT_AVAILABILITY,
  });
  assert.equal(brk.hasConflict, true);
  assert.equal(brk.reason, 'during_break');

  // Sunday day off
  const sunday = detectBookingConflict({
    date: '2026-12-27',
    time: '12:00',
    durationMinutes: 60,
    masterId: 'master-1',
    existingBookings: existing,
    availability: DEFAULT_AVAILABILITY,
  });
  assert.equal(sunday.hasConflict, true);
  assert.equal(sunday.reason, 'day_off');

  // Clean slot
  const free = detectBookingConflict({
    date: '2026-12-22',
    time: '15:00',
    durationMinutes: 60,
    masterId: 'master-1',
    existingBookings: existing,
    availability: DEFAULT_AVAILABILITY,
  });
  assert.equal(free.hasConflict, false);
});
