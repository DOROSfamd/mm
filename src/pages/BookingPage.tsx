import { useEffect, useMemo, useState } from 'react';
import { Check, Clock, Copy, Phone, Send } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import {
  getBookingCooldownRemainingSec,
  getOrCreateDeviceKey,
  recordBookingRequestTimestamp,
} from '@/src/services/local-crm/crmStore';
import { resolveAvailability } from '@/src/services/realtime/availabilityService';
import {
  BOOKING_COOLDOWN_MS,
  buildBookingTelegramMessage,
  buildTelegramBookingUrl,
  formatDuration,
  formatPriceTjs,
  formatTajikPhoneDisplay,
  getTodayIso,
  getWeekdayKey,
  isValidTajikPhone,
  normalizeTajikPhone,
  pickText,
  sanitizeTelegramHandle,
  toTelHref,
} from '@/src/utils/validators';

const QUICK_TIMES = ['09:30', '10:30', '11:30', '13:00', '14:30', '16:00', '17:30', '18:30'];

export function BookingPage() {
  const { t, locale } = useLanguage();
  const { services, masters, settings, availabilityMap } = useStudioData();
  const [searchParams] = useSearchParams();

  const initialServiceId = searchParams.get('service') || services[0]?.id || '';
  const initialMasterId = searchParams.get('master') || 'any';

  const [selectedServiceId, setSelectedServiceId] = useState(initialServiceId);
  const [selectedMasterId, setSelectedMasterId] = useState(initialMasterId);
  const [date, setDate] = useState(getTodayIso());
  const [time, setTime] = useState('11:30');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+992 ');
  const [comment, setComment] = useState('');

  const [errorText, setErrorText] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [preparedUrl, setPreparedUrl] = useState<string | null>(null);
  const [preparedMessage, setPreparedMessage] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(() => getBookingCooldownRemainingSec(BOOKING_COOLDOWN_MS));

  useEffect(() => {
    if (!selectedServiceId && services[0]?.id) {
      setSelectedServiceId(services[0].id);
    }
  }, [services, selectedServiceId]);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSec(getBookingCooldownRemainingSec(BOOKING_COOLDOWN_MS));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId || s.slug === selectedServiceId),
    [services, selectedServiceId],
  );

  const selectedMaster = useMemo(
    () => (selectedMasterId === 'any' ? null : masters.find((m) => m.id === selectedMasterId) ?? null),
    [masters, selectedMasterId],
  );

  const isSelectedDayOff = useMemo(() => {
    if (!selectedMaster || !date) return false;
    const avail = resolveAvailability(selectedMaster.id, availabilityMap);
    if (avail.daysOff.includes(date)) return true;
    const weekday = getWeekdayKey(date);
    if (!weekday) return false;
    return !avail.workingHours[weekday]?.enabled;
  }, [selectedMaster, date, availabilityMap]);

  const telHref = toTelHref(settings.phone);
  const tgHandle = sanitizeTelegramHandle(settings.telegramHandle);

  const handlePrepareBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    if (!selectedService) {
      setErrorText(t.bookingPage.invalidService);
      return;
    }
    if (!date || !time) {
      setErrorText(t.bookingPage.invalidDateTime);
      return;
    }
    if (fullName.trim().length < 2) {
      setErrorText(t.bookingPage.invalidName);
      return;
    }
    if (!isValidTajikPhone(phone)) {
      setErrorText(t.bookingPage.invalidPhone);
      return;
    }

    const localRemaining = getBookingCooldownRemainingSec(BOOKING_COOLDOWN_MS);
    if (localRemaining > 0) {
      setCooldownSec(localRemaining);
      setErrorText(`${t.bookingPage.rateLimitError} (${localRemaining} с)`);
      return;
    }

    setSubmitting(true);
    try {
      // Optional server-side rate-limit check (max 1 request / 60s)
      const res = await fetch('/api/booking/rate-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceKey: getOrCreateDeviceKey() }),
      }).catch(() => null);

      if (res && res.status === 429) {
        const payload = (await res.json().catch(() => ({}))) as { retryAfterSeconds?: number };
        const waitSec = Math.max(1, Number(payload.retryAfterSeconds) || 60);
        setCooldownSec(waitSec);
        setErrorText(`${t.bookingPage.rateLimitError} (${waitSec} с)`);
        setSubmitting(false);
        return;
      }

      const normalizedPhone = formatTajikPhoneDisplay(normalizeTajikPhone(phone));
      const message = buildBookingTelegramMessage({
        locale,
        serviceName: pickText(selectedService.name, locale),
        priceText: formatPriceTjs(selectedService.price, locale),
        durationText: formatDuration(selectedService.durationMinutes, locale),
        masterName: selectedMaster ? selectedMaster.name : t.common.anyMaster,
        date,
        time,
        clientName: fullName.trim(),
        clientPhone: normalizedPhone,
        comment: comment.trim() || undefined,
        building: `${pickText(settings.city, locale)}, ${settings.building}`,
      });

      const url = buildTelegramBookingUrl(tgHandle, message);
      recordBookingRequestTimestamp();
      setCooldownSec(60);
      setPreparedMessage(message);
      setPreparedUrl(url);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorText('Не удалось скопировать текст. Выделите его вручную.');
    }
  };

  return (
    <div className="bg-[#FAF7F4] py-10 sm:py-16 lg:py-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <header className="max-w-2xl mb-10">
          <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
            {t.bookingPage.kicker}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#453532] leading-[1.08]">
            {t.bookingPage.title}
          </h1>
          <p className="mt-3 text-[15px] sm:text-base text-[#706460] leading-relaxed">
            {t.bookingPage.subtitle}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Form or Prepared Request View */}
          <div className="lg:col-span-8">
            {preparedUrl ? (
              <div className="bg-white border border-[#E0D5CE] p-6 sm:p-9 space-y-6">
                <div>
                  <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#967334]">
                    {t.bookingPage.pendingBadge}
                  </p>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#453532]">
                    {t.bookingPage.preparedTitle}
                  </h2>
                  <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#5C4E4A]">
                    {t.bookingPage.preparedNotice}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#706460] mb-2">
                    {t.bookingPage.messagePreview}
                  </p>
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[#453532] bg-[#FAF7F4] border border-[#E0D5CE] p-4 sm:p-5">
                    {preparedMessage}
                  </pre>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={preparedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors"
                  >
                    <Send className="h-4 w-4 text-[#D6B170]" />
                    {t.bookingPage.sendViaTelegram}
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#D8CAC2] bg-white text-[#453532] text-sm font-medium hover:bg-[#FAF7F4] transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="h-4 w-4 text-[#296B3C]" /> : <Copy className="h-4 w-4" />}
                    {copied ? t.common.copied : t.common.copyText}
                  </button>
                </div>

                <div className="pt-5 border-t border-[#EAE2DC] flex flex-wrap items-center justify-between gap-4 text-xs text-[#706460]">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {cooldownSec > 0
                      ? `${t.bookingPage.cooldownActive} ${cooldownSec} с`
                      : t.bookingPage.cooldownNotice}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPreparedUrl(null);
                      setErrorText(null);
                    }}
                    className="font-medium text-[#453532] underline underline-offset-4 cursor-pointer"
                  >
                    {t.bookingPage.newRequest}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => void handlePrepareBooking(e)}
                noValidate
                className="bg-white border border-[#E0D5CE] p-5 sm:p-8 space-y-7"
              >
                {/* Service */}
                <div>
                  <label htmlFor="booking-service" className="block text-sm font-semibold text-[#453532] mb-2">
                    1. {t.bookingPage.selectServiceLabel}
                  </label>
                  <select
                    id="booking-service"
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="w-full h-12 px-4 bg-[#FAF7F4] border border-[#D8CAC2] text-sm text-[#453532] focus:border-[#967334] focus:outline-none"
                  >
                    {services.map((srv) => (
                      <option key={srv.id} value={srv.id}>
                        {pickText(srv.name, locale)} — {formatPriceTjs(srv.price, locale)} ({formatDuration(srv.durationMinutes, locale)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Specialist */}
                <div>
                  <p className="block text-sm font-semibold text-[#453532] mb-2">
                    2. {t.bookingPage.selectMasterLabel}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedMasterId('any')}
                      className={`px-4 py-3 text-left border text-sm transition-colors cursor-pointer ${
                        selectedMasterId === 'any'
                          ? 'bg-[#453532] text-white border-[#453532]'
                          : 'bg-[#FAF7F4] text-[#453532] border-[#E0D5CE] hover:bg-[#F7E6E4]/60'
                      }`}
                    >
                      <span className="block font-medium">{t.common.anyMaster}</span>
                    </button>
                    {masters.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMasterId(m.id)}
                        className={`px-4 py-3 text-left border text-sm transition-colors cursor-pointer ${
                          selectedMasterId === m.id
                            ? 'bg-[#453532] text-white border-[#453532]'
                            : 'bg-[#FAF7F4] text-[#453532] border-[#E0D5CE] hover:bg-[#F7E6E4]/60'
                        }`}
                      >
                        <span className="block font-medium truncate">{m.name}</span>
                        <span
                          className={`block text-[11px] truncate ${
                            selectedMasterId === m.id ? 'text-white/75' : 'text-[#706460]'
                          }`}
                        >
                          {pickText(m.position, locale)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="booking-date" className="block text-sm font-semibold text-[#453532] mb-2">
                      3. {t.bookingPage.dateLabel}
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={getTodayIso()}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full h-12 px-4 bg-[#FAF7F4] border border-[#D8CAC2] text-sm text-[#453532] tabular-nums focus:border-[#967334] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="booking-time" className="block text-sm font-semibold text-[#453532] mb-2">
                      {t.bookingPage.timeLabel}
                    </label>
                    <input
                      id="booking-time"
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full h-12 px-4 bg-[#FAF7F4] border border-[#D8CAC2] text-sm text-[#453532] tabular-nums focus:border-[#967334] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {QUICK_TIMES.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTime(slot)}
                      className={`px-3.5 py-2 text-xs font-medium border tabular-nums transition-colors cursor-pointer ${
                        time === slot
                          ? 'bg-[#453532] text-white border-[#453532]'
                          : 'bg-white text-[#453532] border-[#E0D5CE] hover:bg-[#F7E6E4]/60'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>

                {isSelectedDayOff && (
                  <p className="text-xs text-[#855400] bg-[#FFDDB7]/40 border border-[#E5C18A] px-4 py-2.5">
                    {t.bookingPage.dayOffWarning}
                  </p>
                )}

                {/* Contact Info */}
                <div className="pt-4 border-t border-[#EAE2DC] grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="booking-name" className="block text-sm font-semibold text-[#453532] mb-2">
                      4. {t.bookingPage.fullNameLabel}
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t.bookingPage.fullNamePlaceholder}
                      className="w-full h-12 px-4 bg-[#FAF7F4] border border-[#D8CAC2] text-sm text-[#453532] placeholder:text-[#8D817D] focus:border-[#967334] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="booking-phone" className="block text-sm font-semibold text-[#453532] mb-2">
                      {t.bookingPage.phoneLabel}
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.bookingPage.phonePlaceholder}
                      className="w-full h-12 px-4 bg-[#FAF7F4] border border-[#D8CAC2] text-sm text-[#453532] tabular-nums placeholder:text-[#8D817D] focus:border-[#967334] focus:outline-none"
                    />
                    <p className="mt-1.5 text-[11px] text-[#706460]">{t.bookingPage.phoneHint}</p>
                  </div>
                </div>

                <div>
                  <label htmlFor="booking-comment" className="block text-sm font-medium text-[#453532] mb-2">
                    {t.bookingPage.commentLabel}
                  </label>
                  <textarea
                    id="booking-comment"
                    rows={2}
                    maxLength={400}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={t.bookingPage.commentPlaceholder}
                    className="w-full p-3.5 bg-[#FAF7F4] border border-[#D8CAC2] text-sm text-[#453532] placeholder:text-[#8D817D] focus:border-[#967334] focus:outline-none resize-none"
                  />
                </div>

                {errorText && (
                  <p className="text-sm text-[#9E2A2B] bg-[#FDECEC] border border-[#F3C6C6] px-4 py-3" role="alert">
                    {errorText}
                  </p>
                )}

                <div className="space-y-3">
                  <button
                    type="submit"
                    disabled={submitting || cooldownSec > 0}
                    className="w-full h-12 inline-flex items-center justify-center gap-2 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] disabled:opacity-55 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4 text-[#D6B170]" />
                    {cooldownSec > 0
                      ? `${t.bookingPage.cooldownActive} ${cooldownSec} с`
                      : t.bookingPage.sendViaTelegram}
                  </button>
                  <p className="text-xs text-[#706460] leading-relaxed">
                    {t.bookingPage.telegramExplain}
                  </p>
                </div>
              </form>
            )}
          </div>

          {/* Sticky Summary Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white border border-[#E0D5CE] p-6 space-y-4">
              <h2 className="font-display text-2xl font-medium text-[#453532]">
                {t.bookingPage.summaryTitle}
              </h2>

              <dl className="space-y-3 text-sm border-t border-[#EAE2DC] pt-4">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#706460]">{t.bookingPage.stepService}</dt>
                  <dd className="font-medium text-[#453532] text-right">
                    {selectedService ? pickText(selectedService.name, locale) : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#706460]">{t.bookingPage.stepMaster}</dt>
                  <dd className="font-medium text-[#453532] text-right">
                    {selectedMaster ? selectedMaster.name : t.common.anyMaster}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#706460]">{t.bookingPage.dateLabel}</dt>
                  <dd className="font-medium text-[#453532] tabular-nums">{date || '—'}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#706460]">{t.bookingPage.timeLabel}</dt>
                  <dd className="font-medium text-[#453532] tabular-nums">{time || '—'}</dd>
                </div>
                <div className="pt-3 border-t border-[#EAE2DC] flex justify-between items-baseline gap-3">
                  <dt className="text-[#706460]">{t.servicesPage.priceLabel}</dt>
                  <dd className="text-lg font-semibold text-[#453532] tabular-nums">
                    {selectedService ? formatPriceTjs(selectedService.price, locale) : '—'}
                  </dd>
                </div>
                {selectedService && (
                  <p className="text-xs text-[#706460] text-right tabular-nums">
                    {formatDuration(selectedService.durationMinutes, locale)}
                  </p>
                )}
              </dl>

              <p className="pt-3 border-t border-[#EAE2DC] text-xs text-[#706460] leading-relaxed">
                {t.bookingPage.availabilityNote}
              </p>
              <p className="text-[11px] text-[#706460]">{t.bookingPage.cooldownNotice}</p>
            </div>

            {telHref && (
              <a
                href={telHref}
                className="w-full h-12 inline-flex items-center justify-center gap-2 border border-[#D8CAC2] bg-white text-[#453532] text-sm font-medium hover:bg-[#F7E6E4]/60 transition-colors"
              >
                <Phone className="h-4 w-4 text-[#967334]" />
                {t.bookingPage.callInstead}
              </a>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
