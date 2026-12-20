import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Phone, Send, X, MapPin, Calendar } from 'lucide-react';
import { BrandLogo } from '@/src/components/common/BrandLogo';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { LOCALE_LABELS } from '@/src/i18n/translations';
import {
  formatTajikPhoneDisplay,
  pickText,
  sanitizeTelegramHandle,
  toTelHref,
  toWhatsAppHref,
} from '@/src/utils/validators';

export function PublicLayout({ children }: { children: ReactNode }) {
  const { t, locale, setLocale } = useLanguage();
  const { settings, isUsingDemoData } = useStudioData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  const telHref = toTelHref(settings.phone);
  const tgHandle = sanitizeTelegramHandle(settings.telegramHandle);
  const tgHref = `https://t.me/${tgHandle}`;
  const waHref = toWhatsAppHref(settings.whatsapp);
  const phoneDisplay = formatTajikPhoneDisplay(settings.phone);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/services', label: t.nav.services },
    { to: '/team', label: t.nav.team },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F4] text-[#453532]">
      {/* Top Bar: clean single row, 3 balanced zones */}
      <header className="sticky top-0 z-40 h-16 lg:h-[74px] bg-[#FAF7F4]/95 border-b border-[#EAE2DC]">
        <div className="max-w-[1320px] h-full mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-6">
          {/* Zone 1: Official brand logo + single-line wordmark */}
          <Link to="/" className="shrink-0 focus-visible:outline-offset-4" aria-label={t.common.brandName}>
            <BrandLogo logoUrl={settings.logoUrl} />
          </Link>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#453532] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#D6B170]'
                      : 'text-[#706460] hover:text-[#453532]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: RU/TJ/EN selector + Primary Booking CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              className="flex items-center border border-[#E0D5CE] bg-white"
              role="group"
              aria-label="Language switcher"
            >
              {LOCALE_LABELS.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  className={`px-2 py-1.5 text-[11px] sm:text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                    locale === item.code
                      ? 'bg-[#453532] text-white'
                      : 'text-[#706460] hover:text-[#453532]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <Link
              to="/booking"
              className="hidden lg:inline-flex items-center justify-center px-5 py-2.5 bg-[#453532] text-white text-[13px] font-medium tracking-[0.02em] hover:bg-[#332624] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.book}
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center h-10 w-10 border border-[#E0D5CE] bg-white text-[#453532] cursor-pointer"
              aria-label={mobileMenuOpen ? t.nav.close : t.nav.menu}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-height navigation drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-30 lg:hidden bg-[#FAF7F4] flex flex-col justify-between overflow-y-auto px-5 py-8 border-t border-[#EAE2DC]">
          <nav className="flex flex-col divide-y divide-[#EAE2DC]" aria-label="Mobile navigation">
            {[
              { to: '/', label: t.nav.home },
              { to: '/services', label: t.nav.services },
              { to: '/team', label: t.nav.team },
              { to: '/gallery', label: t.nav.gallery },
              { to: '/about', label: t.nav.about },
              { to: '/contact', label: t.nav.contact },
              { to: '/booking', label: t.nav.book },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `py-4 font-display text-3xl font-medium transition-colors ${
                    isActive ? 'text-[#453532]' : 'text-[#706460]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-8 pt-6 border-t border-[#E0D5CE] space-y-4">
            <p className="text-sm text-[#706460]">
              {pickText(settings.address, locale)} · {pickText(settings.workingHours, locale)}
            </p>
            <div className="grid grid-cols-2 gap-3">
              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#D8CAC2] bg-white text-[#453532] text-sm font-medium"
                >
                  <Phone className="h-4 w-4" />
                  {t.common.callNow}
                </a>
              )}
              <a
                href={tgHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3 px-4 bg-[#453532] text-white text-sm font-medium"
              >
                <Send className="h-4 w-4" />
                Telegram
              </a>
            </div>
            <Link
              to="/admin/login"
              className="block pt-2 text-xs text-[#706460] hover:text-[#453532] underline underline-offset-4"
            >
              {t.footer.adminLink}
            </Link>
          </div>
        </div>
      )}

      {/* Subtle honest notice when displaying sample catalog data */}
      {isUsingDemoData && (
        <div className="bg-[#F7E6E4] border-b border-[#E7D4D1]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-2 text-xs text-[#5E4744]">
            {t.common.demoNote}
          </div>
        </div>
      )}

      <main className="flex-1 pb-[68px] lg:pb-0">{children}</main>

      {/* Architectural Editorial Footer */}
      <footer className="bg-[#F2F0EB] border-t border-[#E0D5CE] pb-20 lg:pb-0">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            <div className="lg:col-span-4 space-y-4">
              <BrandLogo logoUrl={settings.logoUrl} />
              <p className="text-sm text-[#706460] leading-relaxed max-w-[36ch]">
                {t.footer.description}
              </p>
              <a
                href={settings.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#453532] underline underline-offset-4 hover:text-[#681F2E] transition-colors"
              >
                <MapPin className="h-4 w-4 text-[#967334]" />
                {t.common.openMap}
              </a>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#706460]">
                {t.footer.navigationTitle}
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/services" className="text-[#453532] hover:text-[#967334] transition-colors">
                    {t.nav.services}
                  </Link>
                </li>
                <li>
                  <Link to="/team" className="text-[#453532] hover:text-[#967334] transition-colors">
                    {t.nav.team}
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="text-[#453532] hover:text-[#967334] transition-colors">
                    {t.nav.gallery}
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="text-[#453532] hover:text-[#967334] transition-colors">
                    {t.nav.about}
                  </Link>
                </li>
                <li>
                  <Link to="/booking" className="text-[#453532] hover:text-[#967334] transition-colors">
                    {t.nav.book}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#706460]">
                {t.footer.contactsTitle}
              </h3>
              <div className="space-y-2.5 text-sm text-[#453532]">
                <p>{pickText(settings.address, locale)}</p>
                {telHref ? (
                  <a
                    href={telHref}
                    className="block tabular-nums font-medium hover:text-[#967334] transition-colors"
                  >
                    {phoneDisplay}
                  </a>
                ) : (
                  <p className="text-[#706460]">{t.common.phoneNotSet}</p>
                )}
                <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
                  <a
                    href={tgHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-[#967334]"
                  >
                    @{tgHandle}
                  </a>
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-[#967334]"
                    >
                      WhatsApp
                    </a>
                  )}
                  {settings.instagram && (
                    <a
                      href={settings.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4 hover:text-[#967334]"
                    >
                      Instagram
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#706460]">
                {t.footer.hoursTitle}
              </h3>
              <p className="text-sm text-[#453532] tabular-nums">{pickText(settings.workingHours, locale)}</p>
              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 mt-2 px-5 py-2.5 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  {t.common.callNow}
                </a>
              )}
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#DFD6CF] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#706460]">
            <span>© {new Date().getFullYear()} MijMary Rose Beauty Studio. {t.footer.rights}</span>
            <Link to="/admin/login" className="hover:text-[#453532] transition-colors">
              {t.footer.adminLink}
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile one-tap bottom action bar (56px height, <= 15% sticky cap with header) */}
      <div
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white border-t border-[#E0D5CE] grid grid-cols-3"
        aria-label="Quick actions"
      >
        <a
          href={telHref || '/contact'}
          className="flex items-center justify-center gap-1.5 text-[13px] font-medium text-[#453532] border-r border-[#EAE2DC] active:bg-[#FAF7F4]"
        >
          <Phone className="h-4 w-4 text-[#967334]" />
          <span className="whitespace-nowrap">{t.nav.call}</span>
        </a>
        <Link
          to="/booking"
          className="flex items-center justify-center gap-1.5 text-[13px] font-semibold bg-[#453532] text-white active:bg-[#332624]"
        >
          <Calendar className="h-4 w-4 text-[#D6B170]" />
          <span className="whitespace-nowrap">{t.nav.book}</span>
        </Link>
        <a
          href={tgHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 text-[13px] font-medium text-[#453532] border-l border-[#EAE2DC] active:bg-[#FAF7F4]"
        >
          <Send className="h-4 w-4 text-[#967334]" />
          <span className="whitespace-nowrap">Telegram</span>
        </a>
      </div>
    </div>
  );
}
