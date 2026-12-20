import { ArrowLeft, Send } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { formatDuration, formatPriceTjs, pickText } from '@/src/utils/validators';

export function ServiceDetailPage() {
  const { slug } = useParams();
  const { t, locale } = useLanguage();
  const { services, categories, masters } = useStudioData();

  const service = services.find((s) => s.slug === slug || s.id === slug);

  if (!service) {
    return (
      <div className="bg-[#FAF7F4] py-20 px-4 text-center">
        <h1 className="font-display text-3xl text-[#453532]">{t.servicesPage.noResults}</h1>
        <Link
          to="/services"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 bg-[#453532] text-white text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.common.backToServices}
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === service.categoryId);
  const assignedMasters = masters.filter(
    (m) => service.masterIds.includes(m.id) || m.serviceIds.includes(service.id),
  );
  const related = services
    .filter((s) => s.id !== service.id && s.categoryId === service.categoryId)
    .slice(0, 3);

  return (
    <div className="bg-[#FAF7F4] py-10 sm:py-16 lg:py-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm text-[#706460] hover:text-[#453532] transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.common.backToServices}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <div className="aspect-[4/3] overflow-hidden border border-[#E0D5CE] bg-[#F2F0EB]">
              <SafeImage
                src={service.imageUrl}
                alt={pickText(service.name, locale)}
                loading="eager"
                className="w-full h-full object-cover"
                fallbackLabel={pickText(service.name, locale)}
              />
            </div>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E0D5CE] p-6 sm:p-8">
            <p className="text-xs font-medium text-[#967334]">
              {category ? pickText(category.name, locale) : ''}
              {service.isDemo && (
                <>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{t.common.demoBadge}</span>
                </>
              )}
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium text-[#453532] leading-[1.12]">
              {pickText(service.name, locale)}
            </h1>
            <p className="mt-4 text-[15px] leading-[1.7] text-[#5C4E4A]">
              {pickText(service.description, locale)}
            </p>

            <dl className="mt-7 pt-5 border-t border-[#EAE2DC] grid grid-cols-2 gap-4">
              <div>
                <dt className="text-xs text-[#706460]">{t.servicesPage.priceLabel}</dt>
                <dd className="mt-1 text-xl font-semibold text-[#453532] tabular-nums">
                  {formatPriceTjs(service.price, locale)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#706460]">{t.servicesPage.durationLabel}</dt>
                <dd className="mt-1 text-xl font-semibold text-[#453532] tabular-nums">
                  {formatDuration(service.durationMinutes, locale)}
                </dd>
              </div>
            </dl>

            <Link
              to={`/booking?service=${encodeURIComponent(service.id)}`}
              className="mt-7 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] transition-colors"
            >
              <Send className="h-4 w-4 text-[#D6B170]" />
              {t.common.bookThis}
            </Link>

            {assignedMasters.length > 0 && (
              <div className="mt-7 pt-5 border-t border-[#EAE2DC]">
                <h2 className="text-xs font-semibold tracking-[0.06em] uppercase text-[#706460]">
                  {t.servicesPage.availableMasters}
                </h2>
                <div className="mt-3 space-y-2.5">
                  {assignedMasters.map((m) => (
                    <Link
                      key={m.id}
                      to={`/team/${m.slug}`}
                      className="flex items-center gap-3 p-2 border border-[#EAE2DC] hover:bg-[#FAF7F4] transition-colors"
                    >
                      <SafeImage
                        src={m.portraitUrl}
                        alt={m.name}
                        objectPosition="top"
                        className="h-11 w-11 object-cover shrink-0 bg-[#F2F0EB]"
                        fallbackLabel={m.name}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#453532] truncate">{m.name}</p>
                        <p className="text-xs text-[#706460] truncate">{pickText(m.position, locale)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#E0D5CE]">
            <h2 className="font-display text-3xl font-medium text-[#453532] mb-8">
              {t.servicesPage.relatedServices}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((srv) => (
                <Link
                  key={srv.id}
                  to={`/services/${srv.slug}`}
                  className="group border border-[#E0D5CE] bg-white p-5 hover:border-[#C9B7AC] transition-colors"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#F2F0EB] mb-4">
                    <SafeImage
                      src={srv.imageUrl}
                      alt={pickText(srv.name, locale)}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      fallbackLabel={pickText(srv.name, locale)}
                    />
                  </div>
                  <p className="text-xs text-[#706460] tabular-nums">
                    {formatDuration(srv.durationMinutes, locale)}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-semibold text-[#453532]">{formatPriceTjs(srv.price, locale)}</span>
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-medium text-[#453532]">
                    {pickText(srv.name, locale)}
                  </h3>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
