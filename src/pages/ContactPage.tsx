import { ExternalLink, Instagram, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import {
  formatTajikPhoneDisplay,
  pickText,
  sanitizeTelegramHandle,
  toTelHref,
  toWhatsAppHref,
} from '@/src/utils/validators';

export function ContactPage() {
  const { t, locale } = useLanguage();
  const { settings } = useStudioData();

  const telHref = toTelHref(settings.phone);
  const waHref = toWhatsAppHref(settings.whatsapp);
  const tgHandle = sanitizeTelegramHandle(settings.telegramHandle);
  const tgHref = `https://t.me/${tgHandle}`;
  const phoneDisplay = formatTajikPhoneDisplay(settings.phone);

  return (
    <div className="bg-[#FAF7F4] py-12 sm:py-16 lg:py-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <header className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
            {t.contactPage.kicker}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#453532] leading-[1.08]">
            {t.contactPage.title}
          </h1>
          <p className="mt-3 text-[15px] sm:text-base text-[#706460] leading-relaxed">
            {t.contactPage.subtitle}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 bg-white border border-[#E0D5CE] p-6 sm:p-8 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#706460]">
                  {t.common.addressLabel}
                </p>
                <p className="mt-1.5 text-lg font-medium text-[#453532]">
                  {pickText(settings.address, locale)}
                </p>
              </div>

              <div className="pt-5 border-t border-[#EAE2DC]">
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#706460]">
                  {t.common.workingHoursLabel}
                </p>
                <p className="mt-1.5 text-base font-medium text-[#453532] tabular-nums">
                  {pickText(settings.workingHours, locale)}
                </p>
              </div>

              <div className="pt-5 border-t border-[#EAE2DC]">
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#706460]">
                  {t.common.phoneLabel}
                </p>
                {telHref ? (
                  <a
                    href={telHref}
                    className="mt-1.5 inline-block text-lg font-semibold text-[#453532] tabular-nums hover:text-[#967334] transition-colors"
                  >
                    {phoneDisplay}
                  </a>
                ) : (
                  <p className="mt-1.5 text-sm text-[#706460]">{t.common.phoneNotSet}</p>
                )}
              </div>

              <div className="pt-5 border-t border-[#EAE2DC]">
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#706460] mb-3">
                  {t.contactPage.quickActionsTitle}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {telHref && (
                    <a
                      href={telHref}
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors"
                    >
                      <Phone className="h-4 w-4 text-[#D6B170]" />
                      {t.common.callNow}
                    </a>
                  )}
                  <a
                    href={tgHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#D8CAC2] bg-[#FAF7F4] text-[#453532] text-sm font-medium hover:bg-[#F7E6E4]/70 transition-colors"
                  >
                    <Send className="h-4 w-4 text-[#967334]" />
                    @{tgHandle}
                  </a>
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#E0D5CE] bg-white text-[#453532] text-sm font-medium hover:bg-[#FAF7F4] transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 text-[#967334]" />
                      {t.common.openWhatsApp}
                    </a>
                  )}
                  {settings.instagram && (
                    <a
                      href={settings.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#E0D5CE] bg-white text-[#453532] text-sm font-medium hover:bg-[#FAF7F4] transition-colors"
                    >
                      <Instagram className="h-4 w-4 text-[#967334]" />
                      {t.common.openInstagram}
                    </a>
                  )}
                </div>
              </div>
            </div>

            <Link
              to="/booking"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 bg-[#F7E6E4] border border-[#E2C9C5] text-[#453532] text-sm font-semibold hover:bg-[#F1D8D5] transition-colors"
            >
              <Send className="h-4 w-4 text-[#967334]" />
              {t.nav.book}
            </Link>
          </div>

          <div className="lg:col-span-7 flex flex-col border border-[#E0D5CE] bg-white overflow-hidden">
            <div className="flex-1 min-h-[280px] sm:min-h-[360px] bg-[#F2F0EB] overflow-hidden">
              <SafeImage
                src={settings.heroImageUrl}
                alt="MijMary Rose Beauty Studio at Rudaki Plaza, Khujand"
                className="w-full h-full object-cover"
                fallbackLabel="Rudaki Plaza, Khujand"
              />
            </div>
            <div className="p-6 sm:p-7 border-t border-[#EAE2DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#453532] flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#967334] shrink-0" />
                  {t.contactPage.mapCardTitle}
                </h2>
                <p className="mt-1 text-sm text-[#706460]">{t.contactPage.mapCardText}</p>
              </div>
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors whitespace-nowrap shrink-0"
              >
                {t.common.openMap}
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
