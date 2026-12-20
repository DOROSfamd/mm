import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { formatDuration, formatPriceTjs, pickText } from '@/src/utils/validators';

export function ServicesPage() {
  const { t, locale } = useLanguage();
  const { services, categories, loading, error, refresh } = useStudioData();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [queryText, setQueryText] = useState('');

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return services.filter((srv) => {
      const catMatch = selectedCategory === 'all' || srv.categoryId === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const hay = [
        pickText(srv.name, locale),
        pickText(srv.shortDescription, locale),
        srv.name.ru,
        srv.name.en,
        srv.name.tj,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [services, selectedCategory, queryText, locale]);

  const getCategoryName = (id: string) => {
    const cat = categories.find((c) => c.id === id);
    return cat ? pickText(cat.name, locale) : '';
  };

  return (
    <div className="bg-[#FAF7F4] py-12 sm:py-16 lg:py-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
            {t.servicesPage.kicker}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#453532] leading-[1.08]">
            {t.servicesPage.title}
          </h1>
          <p className="mt-3 text-[15px] sm:text-base text-[#706460] leading-relaxed">
            {t.servicesPage.subtitle}
          </p>
        </header>

        {/* Clean Filter Bar */}
        <div className="mt-9 pb-6 border-b border-[#E0D5CE] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Service categories">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 text-xs sm:text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-[#453532] text-white border-[#453532]'
                  : 'bg-white text-[#453532] border-[#E0D5CE] hover:bg-[#F7E6E4]/50'
              }`}
            >
              {t.common.all}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 text-xs sm:text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'bg-[#453532] text-white border-[#453532]'
                    : 'bg-white text-[#453532] border-[#E0D5CE] hover:bg-[#F7E6E4]/50'
                }`}
              >
                {pickText(cat.name, locale)}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="h-4 w-4 text-[#706460] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder={t.common.searchPlaceholder}
              className="w-full h-10 pl-10 pr-4 bg-white border border-[#E0D5CE] text-sm text-[#453532] placeholder:text-[#8D817D] focus:border-[#967334] focus:outline-none"
            />
          </div>
        </div>

        {loading && (
          <div className="py-16 text-center text-sm text-[#706460]">{t.common.loading}</div>
        )}

        {!loading && error && (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm text-[#9E2A2B]">{t.common.errorLoad}</p>
            <button
              type="button"
              onClick={() => void refresh()}
              className="px-5 py-2.5 bg-[#453532] text-white text-sm font-medium cursor-pointer"
            >
              {t.common.retry}
            </button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="py-16 text-center space-y-4">
            <p className="text-sm text-[#706460]">{t.servicesPage.noResults}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setQueryText('');
              }}
              className="px-5 py-2.5 border border-[#D8CAC2] bg-white text-sm font-medium text-[#453532] hover:bg-[#F7E6E4]/50 cursor-pointer"
            >
              {t.servicesPage.resetFilter}
            </button>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
            {filtered.map((srv) => (
              <article key={srv.id} className="group flex flex-col border-b border-[#E0D5CE] pb-7">
                <Link to={`/services/${srv.slug}`} className="block aspect-[16/10] overflow-hidden bg-[#F2F0EB] border border-[#EAE2DC]">
                  <SafeImage
                    src={srv.imageUrl}
                    alt={pickText(srv.name, locale)}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    fallbackLabel={pickText(srv.name, locale)}
                  />
                </Link>
                <div className="mt-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#706460]">
                        {getCategoryName(srv.categoryId)}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatDuration(srv.durationMinutes, locale)}</span>
                        {srv.isDemo && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{t.common.demoBadge}</span>
                          </>
                        )}
                      </p>
                      <h2 className="mt-1 font-display text-2xl sm:text-[26px] font-medium text-[#453532] leading-snug">
                        <Link to={`/services/${srv.slug}`} className="hover:text-[#681F2E] transition-colors">
                          {pickText(srv.name, locale)}
                        </Link>
                      </h2>
                    </div>
                    <p className="text-base font-semibold text-[#453532] tabular-nums whitespace-nowrap shrink-0">
                      {formatPriceTjs(srv.price, locale)}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-[#706460] leading-relaxed flex-1">
                    {pickText(srv.shortDescription, locale)}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-4">
                    <Link
                      to={`/booking?service=${encodeURIComponent(srv.id)}`}
                      className="inline-flex items-center justify-center px-5 py-2.5 bg-[#453532] text-white text-xs sm:text-[13px] font-medium hover:bg-[#332624] transition-colors whitespace-nowrap"
                    >
                      {t.common.bookThis}
                    </Link>
                    <Link
                      to={`/services/${srv.slug}`}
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
