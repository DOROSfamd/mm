import { ArrowRight, MapPin, Phone, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import {
  formatDuration,
  formatPriceTjs,
  pickText,
  sanitizeTelegramHandle,
  toTelHref,
} from '@/src/utils/validators';

export function HomePage() {
  const { t, locale } = useLanguage();
  const { services, categories, masters, gallery, reviews, settings } = useStudioData();

  const featuredServices = (services.filter((s) => s.isFeatured).length > 0
    ? services.filter((s) => s.isFeatured)
    : services
  ).slice(0, 4);

  const previewGallery = gallery.slice(0, 4);
  const telHref = toTelHref(settings.phone);
  const tgHandle = sanitizeTelegramHandle(settings.telegramHandle);

  const getCategoryName = (categoryId: string) => {
    const found = categories.find((c) => c.id === categoryId);
    return found ? pickText(found.name, locale) : '';
  };

  return (
    <div className="bg-[#FAF7F4]">
      {/* 1. Editorial Hero — balanced asymmetric 2-column split */}
      <section className="border-b border-[#EAE2DC]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-[13px] font-semibold tracking-[0.08em] uppercase text-[#967334]">
                {t.home.eyebrow}
              </p>
              <h1 className="mt-4 font-display text-[40px] leading-[1.06] sm:text-[54px] lg:text-[64px] font-medium tracking-[-0.02em] text-[#453532]">
                {pickText(settings.heroHeadline, locale) || t.home.heroTitle}
              </h1>
              <p className="mt-5 text-[15px] sm:text-[17px] leading-[1.65] text-[#706460] max-w-[46ch]">
                {pickText(settings.heroSubtitle, locale) || t.home.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3">
                <Link
                  to="/booking"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors whitespace-nowrap"
                >
                  <Send className="h-4 w-4 text-[#D6B170]" />
                  {t.home.heroPrimaryCta}
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#D8CAC2] bg-white text-[#453532] text-sm font-medium hover:bg-[#F7E6E4]/60 transition-colors whitespace-nowrap"
                >
                  {t.home.heroSecondaryCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[#706460]">
                {telHref && (
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-1.5 font-medium text-[#453532] hover:text-[#967334] transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#967334]" />
                    {t.common.callNow}
                  </a>
                )}
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#453532] transition-colors"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#967334]" />
                  {settings.building}
                </a>
                <span className="tabular-nums">{pickText(settings.workingHours, locale)}</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[480px] overflow-hidden border border-[#E0D5CE] bg-[#F2F0EB]">
                <SafeImage
                  src={settings.heroImageUrl}
                  alt="MijMary Rose Beauty Studio reception inside Rudaki Plaza"
                  loading="eager"
                  className="w-full h-full object-cover"
                  fallbackLabel="MijMary Rose"
                />
              </div>
            </div>
          </div>

          {/* Crisp 4-column studio summary strip below hero */}
          <div className="mt-10 pt-8 border-t border-[#E0D5CE] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            <div>
              <p className="text-xs font-medium text-[#706460]">{t.common.addressLabel}</p>
              <p className="mt-1 text-sm sm:text-[15px] font-semibold text-[#453532]">
                {pickText(settings.city, locale)}, {settings.building}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#706460]">{t.common.workingHoursLabel}</p>
              <p className="mt-1 text-sm sm:text-[15px] font-semibold text-[#453532] tabular-nums">
                {pickText(settings.workingHours, locale)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#706460]">{t.common.telegramLabel}</p>
              <a
                href={`https://t.me/${tgHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-sm sm:text-[15px] font-semibold text-[#453532] underline underline-offset-4 hover:text-[#967334]"
              >
                @{tgHandle}
              </a>
            </div>
            <div>
              <p className="text-xs font-medium text-[#706460]">{t.common.phoneLabel}</p>
              {telHref ? (
                <a
                  href={telHref}
                  className="mt-1 inline-block text-sm sm:text-[15px] font-semibold text-[#453532] hover:text-[#967334] tabular-nums"
                >
                  {t.common.callNow}
                </a>
              ) : (
                <p className="mt-1 text-sm text-[#706460]">{t.common.phoneNotSet}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Services — editorial hairline list + imagery */}
      <section className="py-14 sm:py-20 lg:py-24 border-b border-[#EAE2DC]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
                {t.home.servicesKicker}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.1] text-[#453532]">
                {t.home.servicesTitle}
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#453532] border-b border-[#D6B170] pb-1 hover:text-[#967334] transition-colors w-fit whitespace-nowrap"
            >
              {t.home.servicesLink}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
            {featuredServices.map((srv) => (
              <Link
                key={srv.id}
                to={`/services/${srv.slug}`}
                className="group block border-b border-[#E0D5CE] pb-6"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#F2F0EB] border border-[#EAE2DC]">
                  <SafeImage
                    src={srv.imageUrl}
                    alt={pickText(srv.name, locale)}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    fallbackLabel={pickText(srv.name, locale)}
                  />
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#706460]">
                      {getCategoryName(srv.categoryId)}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatDuration(srv.durationMinutes, locale)}</span>
                    </p>
                    <h3 className="mt-1 font-display text-2xl sm:text-[26px] font-medium text-[#453532] group-hover:text-[#681F2E] transition-colors leading-snug">
                      {pickText(srv.name, locale)}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#706460] leading-relaxed line-clamp-2">
                      {pickText(srv.shortDescription, locale)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[15px] sm:text-base font-semibold text-[#453532] tabular-nums whitespace-nowrap">
                      {formatPriceTjs(srv.price, locale)}
                    </p>
                    {srv.isDemo && (
                      <span className="block mt-0.5 text-[11px] text-[#706460]">{t.common.demoBadge}</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Studio Space Editorial Feature — using real attached salon interior photo */}
      <section className="py-14 sm:py-20 lg:py-24 bg-[#F2F0EB] border-b border-[#E0D5CE]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="arch-frame overflow-hidden border border-[#D8CAC2] bg-white aspect-[3/4] max-w-[440px] mx-auto lg:mx-0">
                <SafeImage
                  src={settings.interiorImageUrl}
                  alt="MijMary Rose Beauty Studio real interior architecture in Khujand"
                  className="w-full h-full object-cover"
                  fallbackLabel="Rudaki Plaza"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
                {t.home.interiorKicker}
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[46px] font-medium leading-[1.1] text-[#453532]">
                {t.home.interiorTitle}
              </h2>
              <p className="mt-5 text-[15px] sm:text-base leading-[1.7] text-[#5C4E4A] max-w-[54ch]">
                {t.home.interiorBody}
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#DCD0C8] pt-7">
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#453532]">
                    {t.home.interiorFact1Title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#706460] leading-relaxed">
                    {t.home.interiorFact1Text}
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#453532] tabular-nums">
                    {t.home.interiorFact2Title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#706460] leading-relaxed">
                    {t.home.interiorFact2Text}
                  </p>
                </div>
                <div>
                  <h3 className="font-display text-2xl font-medium text-[#453532]">
                    {t.home.interiorFact3Title}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#706460] leading-relaxed">
                    {t.home.interiorFact3Text}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors"
                >
                  <MapPin className="h-4 w-4 text-[#D6B170]" />
                  {t.common.openMap}
                </a>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#CFC0B7] bg-white text-[#453532] text-sm font-medium hover:bg-[#FAF7F4] transition-colors"
                >
                  {t.nav.about}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Specialists — clean arched editorial portraits */}
      <section className="py-14 sm:py-20 lg:py-24 border-b border-[#EAE2DC]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
                {t.home.teamKicker}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.1] text-[#453532]">
                {t.home.teamTitle}
              </h2>
            </div>
            <Link
              to="/team"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#453532] border-b border-[#D6B170] pb-1 hover:text-[#967334] transition-colors w-fit whitespace-nowrap"
            >
              {t.home.teamLink}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8 lg:gap-12">
            {masters.slice(0, 2).map((master) => (
              <Link
                key={master.id}
                to={`/team/${master.slug}`}
                className="group grid grid-cols-1 sm:grid-cols-12 gap-5 items-center border-b border-[#E0D5CE] pb-8"
              >
                <div className="sm:col-span-5 arch-frame overflow-hidden bg-[#F2F0EB] border border-[#E0D5CE] aspect-[3/4]">
                  <SafeImage
                    src={master.portraitUrl}
                    alt={master.name}
                    objectPosition="top"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    fallbackLabel={master.name}
                  />
                </div>
                <div className="sm:col-span-7 space-y-2">
                  <p className="text-xs text-[#706460]">
                    {pickText(master.position, locale)}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="tabular-nums">{master.experienceYears} {t.common.yearsExp}</span>
                  </p>
                  <h3 className="font-display text-3xl font-medium text-[#453532] group-hover:text-[#681F2E] transition-colors">
                    {master.name}
                  </h3>
                  <p className="text-sm text-[#706460] leading-relaxed line-clamp-3">
                    {pickText(master.biography, locale)}
                  </p>
                  <p className="pt-2 text-xs font-medium text-[#453532] underline underline-offset-4">
                    {t.common.details}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Selected Gallery Preview — asymmetric layout */}
      <section className="py-14 sm:py-20 lg:py-24 border-b border-[#EAE2DC]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
                {t.home.galleryKicker}
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.1] text-[#453532]">
                {t.home.galleryTitle}
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#453532] border-b border-[#D6B170] pb-1 hover:text-[#967334] transition-colors w-fit whitespace-nowrap"
            >
              {t.home.galleryLink}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {previewGallery.map((item, idx) => (
              <Link
                key={item.id}
                to="/gallery"
                className={`group overflow-hidden border border-[#E0D5CE] bg-[#F2F0EB] ${
                  idx === 0
                    ? 'lg:col-span-5 aspect-[4/5] lg:aspect-auto lg:h-[400px]'
                    : idx === 1
                      ? 'lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:h-[400px]'
                      : idx === 2
                        ? 'lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:h-[320px]'
                        : 'lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-[320px]'
                }`}
              >
                <SafeImage
                  src={item.imageUrl}
                  alt={pickText(item.title, locale)}
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  fallbackLabel={pickText(item.title, locale)}
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Booking steps & Reviews */}
      <section className="py-14 sm:py-20 lg:py-24 bg-[#F7E6E4]/55 border-b border-[#E7D4D1]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
              {t.home.stepsKicker}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-medium leading-[1.1] text-[#453532]">
              {t.home.stepsTitle}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {[
              { title: t.home.step1Title, text: t.home.step1Text },
              { title: t.home.step2Title, text: t.home.step2Text },
              { title: t.home.step3Title, text: t.home.step3Text },
            ].map((step) => (
              <div key={step.title} className="bg-white border border-[#E6D5D2] p-6 sm:p-7">
                <h3 className="font-display text-2xl font-medium text-[#453532]">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#706460]">{step.text}</p>
              </div>
            ))}
          </div>

          {reviews.length > 0 && (
            <div className="mt-14 pt-12 border-t border-[#E6D5D2]">
              <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
                {t.home.reviewsKicker}
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium text-[#453532]">
                {t.home.reviewsTitle}
              </h2>
              <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-6">
                {reviews.slice(0, 2).map((rev) => (
                  <blockquote key={rev.id} className="bg-white border border-[#E6D5D2] p-6 sm:p-7">
                    <p className="text-[15px] leading-[1.65] text-[#453532]">
                      «{pickText(rev.text, locale)}»
                    </p>
                    <footer className="mt-4 pt-3 border-t border-[#F0E4E1] flex items-center justify-between text-xs text-[#706460]">
                      <span className="font-medium text-[#453532]">{rev.authorName}</span>
                      <span>{pickText(rev.serviceName, locale)}</span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. Final Booking & Direct Call Invitation */}
      <section className="py-16 sm:py-22 lg:py-24">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 text-center">
          <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#453532] max-w-xl mx-auto leading-[1.1]">
            {t.home.ctaTitle}
          </h2>
          <p className="mt-4 text-[15px] sm:text-base text-[#706460] max-w-lg mx-auto">
            {t.home.ctaText}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/booking"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors"
            >
              <Send className="h-4 w-4 text-[#D6B170]" />
              {t.home.heroPrimaryCta}
            </Link>
            {telHref && (
              <a
                href={telHref}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-[#D8CAC2] bg-white text-[#453532] text-sm font-medium hover:bg-[#F7E6E4]/60 transition-colors"
              >
                <Phone className="h-4 w-4 text-[#967334]" />
                {t.common.callNow}
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
