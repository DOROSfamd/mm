import { MapPin, Phone, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { pickText, toTelHref } from '@/src/utils/validators';

export function AboutPage() {
  const { t, locale } = useLanguage();
  const { settings } = useStudioData();
  const telHref = toTelHref(settings.phone);

  return (
    <div className="bg-[#FAF7F4]">
      <section className="py-12 sm:py-16 lg:py-20 border-b border-[#EAE2DC]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
                {t.aboutPage.kicker}
              </p>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl font-medium text-[#453532] leading-[1.08]">
                {t.aboutPage.title}
              </h1>
              <p className="mt-5 text-[15px] sm:text-base leading-[1.7] text-[#5C4E4A] max-w-[54ch]">
                {t.aboutPage.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/booking"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors"
                >
                  <Send className="h-4 w-4 text-[#D6B170]" />
                  {t.nav.book}
                </Link>
                {telHref && (
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-2 px-6 py-3 border border-[#D8CAC2] bg-white text-[#453532] text-sm font-medium hover:bg-[#F7E6E4]/60 transition-colors"
                  >
                    <Phone className="h-4 w-4 text-[#967334]" />
                    {t.common.callNow}
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] overflow-hidden border border-[#E0D5CE] bg-[#F2F0EB]">
                <SafeImage
                  src={settings.heroImageUrl}
                  alt="MijMary Rose Beauty Studio reception"
                  loading="eager"
                  className="w-full h-full object-cover"
                  fallbackLabel="MijMary Rose"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20 bg-[#F2F0EB] border-b border-[#E0D5CE]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="arch-frame overflow-hidden border border-[#D8CAC2] bg-white aspect-[3/4] max-w-[420px] mx-auto lg:mx-0">
                <SafeImage
                  src={settings.interiorImageUrl}
                  alt="MijMary Rose interior architecture in Rudaki Plaza"
                  className="w-full h-full object-cover"
                  fallbackLabel="Rudaki Plaza"
                />
              </div>
            </div>
            <div className="lg:col-span-7 order-1 lg:order-2 space-y-8">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#453532]">
                  {t.aboutPage.philosophyTitle}
                </h2>
                <p className="mt-3 text-[15px] leading-[1.7] text-[#5C4E4A] max-w-[58ch]">
                  {t.aboutPage.philosophyText}
                </p>
              </div>
              <div className="pt-6 border-t border-[#DCD0C8]">
                <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#453532]">
                  {t.aboutPage.spaceTitle}
                </h2>
                <p className="mt-3 text-[15px] leading-[1.7] text-[#5C4E4A] max-w-[58ch]">
                  {t.aboutPage.spaceText}
                </p>
                <a
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#453532] underline underline-offset-4 hover:text-[#967334]"
                >
                  <MapPin className="h-4 w-4 text-[#967334]" />
                  {pickText(settings.address, locale)}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#453532] mb-10">
            {t.aboutPage.principlesTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {[
              { title: t.aboutPage.principle1Title, text: t.aboutPage.principle1Text },
              { title: t.aboutPage.principle2Title, text: t.aboutPage.principle2Text },
              { title: t.aboutPage.principle3Title, text: t.aboutPage.principle3Text },
            ].map((item) => (
              <div key={item.title} className="bg-white border border-[#E0D5CE] p-7">
                <h3 className="font-display text-2xl font-medium text-[#453532]">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#706460]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
