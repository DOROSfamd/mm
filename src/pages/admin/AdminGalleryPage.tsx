import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useAuth } from '@/src/contexts/AuthContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { getFriendlyFirebaseError } from '@/src/services/firebase/errorHandler';
import {
  deleteGalleryDoc,
  deleteReviewDoc,
  loadAdminCatalog,
  saveGalleryDoc,
  saveReviewDoc,
} from '@/src/services/firestore/catalogService';
import type { GalleryItem, ReviewItem } from '@/src/types';
import { generateSafeId } from '@/src/utils/validators';

export function AdminGalleryPage() {
  const { user } = useAuth();
  const { refresh: refreshPublic } = useStudioData();
  const actorEmail = user?.email || 'admin@mm.tj';

  const [tab, setTab] = useState<'gallery' | 'reviews'>('gallery');
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [imgForm, setImgForm] = useState<GalleryItem | null>(null);
  const [isNewImg, setIsNewImg] = useState(false);
  const [revForm, setRevForm] = useState<ReviewItem | null>(null);
  const [isNewRev, setIsNewRev] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'gallery' | 'review'; id: string; label: string } | null>(null);

  const reload = async () => {
    setLoading(true);
    try {
      const data = await loadAdminCatalog();
      setGallery(data.gallery);
      setReviews(data.reviews);
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
  }, []);

  const handleSaveImg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imgForm || !imgForm.imageUrl.trim()) return;
    try {
      await saveGalleryDoc(
        {
          ...imgForm,
          id: imgForm.id || generateSafeId('gal'),
          title: {
            ru: imgForm.title.ru.trim() || 'Фото студии',
            tj: imgForm.title.tj.trim() || imgForm.title.ru.trim(),
            en: imgForm.title.en.trim() || imgForm.title.ru.trim(),
          },
          caption: {
            ru: imgForm.caption.ru.trim(),
            tj: imgForm.caption.tj.trim() || imgForm.caption.ru.trim(),
            en: imgForm.caption.en.trim() || imgForm.caption.ru.trim(),
          },
        },
        actorEmail,
        isNewImg,
      );
      setImgForm(null);
      setNotice('Изображение сохранено в Firestore.');
      await reload();
      await refreshPublic();
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    }
  };

  const handleSaveRev = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revForm || !revForm.authorName.trim()) return;
    try {
      await saveReviewDoc(
        {
          ...revForm,
          id: revForm.id || generateSafeId('rev'),
          text: {
            ru: revForm.text.ru.trim(),
            tj: revForm.text.tj.trim() || revForm.text.ru.trim(),
            en: revForm.text.en.trim() || revForm.text.ru.trim(),
          },
          serviceName: {
            ru: revForm.serviceName.ru.trim(),
            tj: revForm.serviceName.tj.trim() || revForm.serviceName.ru.trim(),
            en: revForm.serviceName.en.trim() || revForm.serviceName.ru.trim(),
          },
        },
        actorEmail,
        isNewRev,
      );
      setRevForm(null);
      setNotice('Отзыв сохранён в Firestore.');
      await reload();
      await refreshPublic();
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E0D5CE] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#453532]">
            Галерея и отзывы
          </h1>
          <p className="mt-1 text-xs text-[#706460]">Прямые URL изображений и модерация отзывов.</p>
        </div>
        <div className="flex gap-2">
          <div className="flex border border-[#D8CAC2] bg-white">
            <button type="button" onClick={() => setTab('gallery')} className={`px-4 py-2 text-xs font-medium cursor-pointer ${tab === 'gallery' ? 'bg-[#453532] text-white' : ''}`}>
              Галерея ({gallery.length})
            </button>
            <button type="button" onClick={() => setTab('reviews')} className={`px-4 py-2 text-xs font-medium cursor-pointer ${tab === 'reviews' ? 'bg-[#453532] text-white' : ''}`}>
              Отзывы ({reviews.length})
            </button>
          </div>
          {tab === 'gallery' ? (
            <button
              type="button"
              onClick={() => {
                setIsNewImg(true);
                setImgForm({
                  id: '',
                  title: { ru: '', tj: '', en: '' },
                  caption: { ru: '', tj: '', en: '' },
                  category: 'Интерьер',
                  imageUrl: '',
                  isPublished: true,
                  displayOrder: gallery.length + 1,
                  aspect: 'square',
                });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#453532] text-white text-xs font-medium cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#D6B170]" />
              Фото
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsNewRev(true);
                setRevForm({
                  id: '',
                  authorName: '',
                  rating: 5,
                  text: { ru: '', tj: '', en: '' },
                  serviceName: { ru: '', tj: '', en: '' },
                  isPublished: true,
                  createdAtLabel: String(new Date().getFullYear()),
                });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#453532] text-white text-xs font-medium cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#D6B170]" />
              Отзыв
            </button>
          )}
        </div>
      </header>

      {notice && <p className="text-xs bg-white border border-[#D6B170] px-4 py-3 text-[#453532]">{notice}</p>}
      {error && <p className="text-xs bg-[#FDECEC] border border-[#F3C6C6] px-4 py-3 text-[#9E2A2B]">{error}</p>}

      {imgForm && (
        <form onSubmit={(e) => void handleSaveImg(e)} className="bg-white border border-[#D8CAC2] p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input type="text" required placeholder="URL изображения" value={imgForm.imageUrl} onChange={(e) => setImgForm({ ...imgForm, imageUrl: e.target.value })} className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
            <input type="text" placeholder="Название (RU)" value={imgForm.title.ru} onChange={(e) => setImgForm({ ...imgForm, title: { ...imgForm.title, ru: e.target.value } })} className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
            <input type="text" placeholder="Категория (Интерьер / Волосы / Ногти)" value={imgForm.category} onChange={(e) => setImgForm({ ...imgForm, category: e.target.value })} className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
            <select value={imgForm.aspect} onChange={(e) => setImgForm({ ...imgForm, aspect: e.target.value as GalleryItem['aspect'] })} className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm">
              <option value="wide">Широкий (16:10)</option>
              <option value="square">Квадрат (1:1)</option>
              <option value="tall">Вертикальный (4:5)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setImgForm(null)} className="px-4 py-2 border border-[#E0D5CE] text-sm cursor-pointer">Отмена</button>
            <button type="submit" className="px-5 py-2 bg-[#453532] text-white text-sm font-medium cursor-pointer">Сохранить</button>
          </div>
        </form>
      )}

      {revForm && (
        <form onSubmit={(e) => void handleSaveRev(e)} className="bg-white border border-[#D8CAC2] p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input type="text" required placeholder="Имя клиента" value={revForm.authorName} onChange={(e) => setRevForm({ ...revForm, authorName: e.target.value })} className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
            <input type="text" placeholder="Услуга (RU)" value={revForm.serviceName.ru} onChange={(e) => setRevForm({ ...revForm, serviceName: { ...revForm.serviceName, ru: e.target.value } })} className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
            <input type="number" min={1} max={5} value={revForm.rating} onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })} className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
          <textarea rows={3} required placeholder="Текст отзыва (RU)" value={revForm.text.ru} onChange={(e) => setRevForm({ ...revForm, text: { ...revForm.text, ru: e.target.value } })} className="w-full p-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={revForm.isPublished} onChange={(e) => setRevForm({ ...revForm, isPublished: e.target.checked })} />
            Опубликовать на сайте
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRevForm(null)} className="px-4 py-2 border border-[#E0D5CE] text-sm cursor-pointer">Отмена</button>
            <button type="submit" className="px-5 py-2 bg-[#453532] text-white text-sm font-medium cursor-pointer">Сохранить</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[#706460]">Загрузка…</div>
      ) : tab === 'gallery' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gallery.map((g) => (
            <article key={g.id} className="bg-white border border-[#E0D5CE] overflow-hidden">
              <SafeImage src={g.imageUrl} alt={g.title.ru} className="w-full h-44 object-cover bg-[#FAF7F4]" fallbackLabel={g.title.ru} />
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#453532] truncate">{g.title.ru}</p>
                  <p className="text-xs text-[#706460]">{g.category}</p>
                </div>
                <button type="button" onClick={() => setDeleteTarget({ type: 'gallery', id: g.id, label: g.title.ru })} className="p-1.5 border border-[#E0D5CE] text-[#9E2A2B] cursor-pointer">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <article key={r.id} className="bg-white border border-[#E0D5CE] p-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#453532]">
                  {r.authorName} · {r.rating}/5 · {r.isPublished ? 'Опубликован' : 'Скрыт'}
                </p>
                <p className="mt-1 text-xs text-[#5C4E4A]">{r.text.ru}</p>
              </div>
              <button type="button" onClick={() => setDeleteTarget({ type: 'review', id: r.id, label: r.authorName })} className="p-1.5 border border-[#E0D5CE] text-[#9E2A2B] cursor-pointer shrink-0">
                <Trash2 className="h-4 w-4" />
              </button>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить?"
        message={`«${deleteTarget?.label ?? ''}» будет удалено из Cloud Firestore.`}
        confirmLabel="Удалить"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          void (async () => {
            if (!deleteTarget) return;
            try {
              if (deleteTarget.type === 'gallery') await deleteGalleryDoc(deleteTarget.id, actorEmail);
              else await deleteReviewDoc(deleteTarget.id, actorEmail);
              await reload();
              await refreshPublic();
            } catch (err) {
              setError(getFriendlyFirebaseError(err));
            } finally {
              setDeleteTarget(null);
            }
          })();
        }}
      />
    </div>
  );
}
