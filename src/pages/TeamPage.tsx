import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { pickText } from '@/src/utils/validators';

export function TeamPage() {
  const { t, locale } = useLanguage();
  const { masters, loading } = useStudioData();

  return (
    <div className="bg-[#FAF7F4] py-12 sm:py-16 lg:py-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <header className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
            {t.teamPage.kicker}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#453532] leading-[1.08]">
            {t.teamPage.title}
          </h1>
          <p className="mt-3 text-[15px] sm:text-base text-[#706460] leading-relaxed">
            {t.teamPage.subtitle}
          </p>
        </header>

        {loading && <div className="py-12 text-center text-sm text-[#706460]">{t.common.loading}</div>}

        {!loading && masters.length === 0 && (
          <div className="py-12 text-center text-sm text-[#706460]">{t.teamPage.noResults}</div>
        )}

        {!loading && masters.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
            {masters.map((master) => (
              <article
                key={master.id}
                className="group grid grid-cols-1 sm:grid-cols-12 gap-6 items-start border-b border-[#E0D5CE] pb-10"
              >
                <Link
                  to={`/team/${master.slug}`}
                  className="sm:col-span-5 block arch-frame overflow-hidden border border-[#E0D5CE] bg-[#F2F0EB] aspect-[3/4]"
                >
                  <SafeImage
                    src={master.portraitUrl}
                    alt={master.name}
                    objectPosition="top"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackLabel={master.name}
                  />
                </Link>

                <div className="sm:col-span-7 flex flex-col">
                  <p className="text-xs text-[#706460]">
                    {pickText(master.position, locale)}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="tabular-nums">{master.experienceYears} {t.common.yearsExp}</span>
                    {master.isDemo && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>{t.common.demoBadge}</span>
                      </>
                    )}
                  </p>
                  <h2 className="mt-1.5 font-display text-3xl sm:text-[34px] font-medium text-[#453532] leading-tight">
                    <Link to={`/team/${master.slug}`} className="hover:text-[#681F2E] transition-colors">
                      {master.name}
                    </Link>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#706460]">
                    {pickText(master.biography, locale)}
                  </p>

                  {master.specializations.length > 0 && (
                    <p className="mt-4 text-xs text-[#5C4E4A]">
                      {master.specializations.join(' · ')}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <Link
                      to={`/booking?master=${encodeURIComponent(master.id)}`}
                      className="inline-flex items-center justify-center px-5 py-2.5 bg-[#453532] text-white text-xs sm:text-[13px] font-medium hover:bg-[#332624] transition-colors whitespace-nowrap"
                    >
                      {t.common.bookWithMaster}
                    </Link>
                    <Link
                      to={`/team/${master.slug}`}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#453532] hover:text-[#967334] transition-colors whitespace-nowrap"
                    >
                      {t.common.details}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
