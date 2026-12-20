import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { pickText } from '@/src/utils/validators';

export function GalleryPage() {
  const { t, locale } = useLanguage();
  const { gallery, loading } = useStudioData();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(gallery.map((g) => g.category).filter(Boolean)));
    return unique;
  }, [gallery]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return gallery;
    return gallery.filter((g) => g.category === selectedCategory);
  }, [gallery, selectedCategory]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev === null ? null : (prev - 1 + filtered.length) % filtered.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, filtered.length]);

  const activeItem = activeIndex !== null ? filtered[activeIndex] : null;

  return (
    <div className="bg-[#FAF7F4] py-12 sm:py-16 lg:py-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#967334]">
            {t.galleryPage.kicker}
          </p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-medium text-[#453532] leading-[1.08]">
            {t.galleryPage.title}
          </h1>
          <p className="mt-3 text-[15px] sm:text-base text-[#706460] leading-relaxed">
            {t.galleryPage.subtitle}
          </p>
        </header>

        {categories.length > 0 && (
          <div className="mt-8 pb-6 border-b border-[#E0D5CE] flex flex-wrap gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => {
                setSelectedCategory('all');
                setActiveIndex(null);
              }}
              className={`px-4 py-2 text-xs sm:text-[13px] font-medium border transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-[#453532] text-white border-[#453532]'
                  : 'bg-white text-[#453532] border-[#E0D5CE] hover:bg-[#F7E6E4]/50'
              }`}
            >
              {t.common.all}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setActiveIndex(null);
                }}
                className={`px-4 py-2 text-xs sm:text-[13px] font-medium border transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#453532] text-white border-[#453532]'
                    : 'bg-white text-[#453532] border-[#E0D5CE] hover:bg-[#F7E6E4]/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {loading && <div className="py-12 text-center text-sm text-[#706460]">{t.common.loading}</div>}

        {!loading && filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-[#706460]">{t.common.empty}</div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6">
            {filtered.map((item, idx) => {
              const spanClass =
                item.aspect === 'wide'
                  ? 'lg:col-span-7 aspect-[16/10]'
                  : item.aspect === 'tall'
                    ? 'lg:col-span-5 aspect-[4/5]'
                    : 'lg:col-span-4 aspect-square';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`group text-left overflow-hidden border border-[#E0D5CE] bg-white cursor-pointer flex flex-col ${spanClass}`}
                >
                  <div className="flex-1 overflow-hidden bg-[#F2F0EB]">
                    <SafeImage
                      src={item.imageUrl}
                      alt={pickText(item.title, locale)}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      fallbackLabel={pickText(item.title, locale)}
                    />
                  </div>
                  <div className="px-4 py-3 border-t border-[#EAE2DC] bg-white flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-[#453532] truncate">
                      {pickText(item.title, locale)}
                    </span>
                    <span className="text-[11px] text-[#706460] shrink-0">{item.category}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#261D1B]/92 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label={t.galleryPage.closeLightbox}
            className="absolute top-4 right-4 h-11 w-11 flex items-center justify-center bg-white/95 text-[#453532] hover:bg-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                aria-label={t.galleryPage.prevImage}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length);
                }}
                className="absolute left-3 sm:left-6 h-11 w-11 flex items-center justify-center bg-white/95 text-[#453532] hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label={t.galleryPage.nextImage}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % filtered.length);
                }}
                className="absolute right-3 sm:right-6 h-11 w-11 flex items-center justify-center bg-white/95 text-[#453532] hover:bg-white cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <SafeImage
              src={activeItem.imageUrl}
              alt={pickText(activeItem.title, locale)}
              loading="eager"
              className="max-h-[75vh] w-auto object-contain bg-[#1F1715]"
              fallbackLabel={pickText(activeItem.title, locale)}
            />
            <div className="mt-4 text-center text-white">
              <p className="font-display text-2xl">{pickText(activeItem.title, locale)}</p>
              <p className="mt-1 text-sm text-white/75">{pickText(activeItem.caption, locale)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
