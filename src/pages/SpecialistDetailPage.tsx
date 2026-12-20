import { ArrowLeft, Send } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { resolveAvailability } from '@/src/services/realtime/availabilityService';
import { formatDuration, formatPriceTjs, pickText } from '@/src/utils/validators';

const DAY_LABELS: Record<string, { ru: string; tj: string; en: string }> = {
  mon: { ru: 'Пн', tj: 'Дш', en: 'Mon' },
  tue: { ru: 'Вт', tj: 'Сш', en: 'Tue' },
  wed: { ru: 'Ср', tj: 'Чш', en: 'Wed' },
  thu: { ru: 'Чт', tj: 'Пш', en: 'Thu' },
  fri: { ru: 'Пт', tj: 'Ҷм', en: 'Fri' },
  sat: { ru: 'Сб', tj: 'Шб', en: 'Sat' },
  sun: { ru: 'Вс', tj: 'Яш', en: 'Sun' },
};

export function SpecialistDetailPage() {
  const { slug } = useParams();
  const { t, locale } = useLanguage();
  const { masters, services, availabilityMap } = useStudioData();

  const master = masters.find((m) => m.slug === slug || m.id === slug);

  if (!master) {
    return (
      <div className="bg-[#FAF7F4] py-20 px-4 text-center">
        <h1 className="font-display text-3xl text-[#453532]">{t.teamPage.noResults}</h1>
        <Link
          to="/team"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 bg-[#453532] text-white text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.common.backToTeam}
        </Link>
      </div>
    );
  }

  const offeredServices = services.filter(
    (s) => master.serviceIds.includes(s.id) || s.masterIds.includes(master.id),
  );
  const avail = resolveAvailability(master.id, availabilityMap);

  return (
    <div className="bg-[#FAF7F4] py-10 sm:py-16 lg:py-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <Link
          to="/team"
          className="inline-flex items-center gap-2 text-sm text-[#706460] hover:text-[#453532] transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.common.backToTeam}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <div className="arch-frame overflow-hidden border border-[#E0D5CE] bg-[#F2F0EB] aspect-[3/4] max-w-[440px] mx-auto lg:mx-0">
              <SafeImage
                src={master.portraitUrl}
                alt={master.name}
                objectPosition="top"
                loading="eager"
                className="w-full h-full object-cover"
                fallbackLabel={master.name}
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#967334]">
                {pickText(master.position, locale)}
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="tabular-nums">{master.experienceYears} {t.common.yearsExp}</span>
              </p>
              <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#453532]">
                {master.name}
              </h1>
              <p className="mt-4 text-[15px] sm:text-base leading-[1.7] text-[#5C4E4A] max-w-[60ch]">
                {pickText(master.biography, locale)}
              </p>
              {master.specializations.length > 0 && (
                <p className="mt-4 text-sm text-[#706460]">
                  <strong className="font-medium text-[#453532]">{t.teamPage.specializations}:</strong>{' '}
                  {master.specializations.join(' · ')}
                </p>
              )}

              <Link
                to={`/booking?master=${encodeURIComponent(master.id)}`}
                className="mt-7 inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors"
              >
                <Send className="h-4 w-4 text-[#D6B170]" />
                {t.common.bookWithMaster}
              </Link>
            </div>

            {/* Schedule table */}
            <div className="border-t border-[#E0D5CE] pt-7">
              <h2 className="font-display text-2xl font-medium text-[#453532] mb-4">
                {t.teamPage.scheduleSummary}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const).map((dayKey) => {
                  const day = avail.workingHours[dayKey];
                  return (
                    <div key={dayKey} className="border border-[#E0D5CE] bg-white px-3.5 py-2.5">
                      <p className="text-xs font-semibold text-[#706460]">{DAY_LABELS[dayKey][locale]}</p>
                      <p className="mt-0.5 text-sm font-medium text-[#453532] tabular-nums">
                        {day?.enabled ? `${day.start}–${day.end}` : t.teamPage.dayOffLabel}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {offeredServices.length > 0 && (
              <div className="border-t border-[#E0D5CE] pt-7">
                <h2 className="font-display text-2xl font-medium text-[#453532] mb-4">
                  {t.teamPage.servicesOffered}
                </h2>
                <div className="divide-y divide-[#E0D5CE] border-y border-[#E0D5CE] bg-white">
                  {offeredServices.map((srv) => (
                    <Link
                      key={srv.id}
                      to={`/booking?service=${encodeURIComponent(srv.id)}&master=${encodeURIComponent(master.id)}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-[#FAF7F4] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm sm:text-[15px] font-medium text-[#453532] truncate">
                          {pickText(srv.name, locale)}
                        </p>
                        <p className="text-xs text-[#706460] tabular-nums">
                          {formatDuration(srv.durationMinutes, locale)}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#453532] tabular-nums whitespace-nowrap shrink-0">
                        {formatPriceTjs(srv.price, locale)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {master.portfolioUrls.length > 0 && (
              <div className="border-t border-[#E0D5CE] pt-7">
                <h2 className="font-display text-2xl font-medium text-[#453532] mb-4">
                  {t.teamPage.portfolio}
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {master.portfolioUrls.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="aspect-[4/3] overflow-hidden border border-[#E0D5CE] bg-[#F2F0EB]">
                      <SafeImage
                        src={url}
                        alt={`${master.name} portfolio ${idx + 1}`}
                        className="w-full h-full object-cover"
                        fallbackLabel={master.name}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
