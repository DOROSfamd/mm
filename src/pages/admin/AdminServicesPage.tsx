import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useAuth } from '@/src/contexts/AuthContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { getFriendlyFirebaseError } from '@/src/services/firebase/errorHandler';
import {
  deleteCategoryDoc,
  deleteServiceDoc,
  loadAdminCatalog,
  saveCategoryDoc,
  saveServiceDoc,
} from '@/src/services/firestore/catalogService';
import type { Category, ServiceItem } from '@/src/types';
import {
  formatPriceTjs,
  generateSafeId,
  isSafeHttpOrLocalUrl,
  isValidDuration,
  isValidPrice,
  slugify,
} from '@/src/utils/validators';

const EMPTY_SERVICE: ServiceItem = {
  id: '',
  slug: '',
  categoryId: '',
  name: { ru: '', tj: '', en: '' },
  shortDescription: { ru: '', tj: '', en: '' },
  description: { ru: '', tj: '', en: '' },
  price: 200,
  currency: 'TJS',
  durationMinutes: 60,
  imageUrl: '',
  masterIds: [],
  isPublished: true,
  isFeatured: false,
  displayOrder: 1,
};

export function AdminServicesPage() {
  const { user } = useAuth();
  const { refresh: refreshPublic } = useStudioData();
  const actorEmail = user?.email || 'admin@mm.tj';

  const [tab, setTab] = useState<'services' | 'categories'>('services');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [serviceForm, setServiceForm] = useState<ServiceItem | null>(null);
  const [isNewService, setIsNewService] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'service' | 'category'; id: string; name: string } | null>(null);

  const [catForm, setCatForm] = useState<Category | null>(null);
  const [isNewCat, setIsNewCat] = useState(false);

  const reload = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await loadAdminCatalog();
      setServices(data.services);
      setCategories(data.categories);
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
  }, []);

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm) return;
    setError(null);
    setNotice(null);

    if (!serviceForm.name.ru.trim()) {
      setError('Укажите название услуги на русском языке.');
      return;
    }
    if (!isValidPrice(serviceForm.price)) {
      setError('Стоимость должна быть числом от 0 до 500 000 TJS.');
      return;
    }
    if (!isValidDuration(serviceForm.durationMinutes)) {
      setError('Длительность должна быть целым числом от 10 до 720 минут.');
      return;
    }
    if (serviceForm.imageUrl && !isSafeHttpOrLocalUrl(serviceForm.imageUrl)) {
      setError('URL изображения должен начинаться с https://, http:// или /.');
      return;
    }

    const payload: ServiceItem = {
      ...serviceForm,
      id: serviceForm.id || generateSafeId('srv'),
      slug: serviceForm.slug.trim() || slugify(serviceForm.name.en || serviceForm.name.ru) || generateSafeId('s'),
      categoryId: serviceForm.categoryId || categories[0]?.id || '',
      name: {
        ru: serviceForm.name.ru.trim(),
        tj: serviceForm.name.tj.trim() || serviceForm.name.ru.trim(),
        en: serviceForm.name.en.trim() || serviceForm.name.ru.trim(),
      },
      shortDescription: {
        ru: serviceForm.shortDescription.ru.trim(),
        tj: serviceForm.shortDescription.tj.trim() || serviceForm.shortDescription.ru.trim(),
        en: serviceForm.shortDescription.en.trim() || serviceForm.shortDescription.ru.trim(),
      },
      description: {
        ru: serviceForm.description.ru.trim() || serviceForm.shortDescription.ru.trim(),
        tj: serviceForm.description.tj.trim() || serviceForm.description.ru.trim() || serviceForm.shortDescription.ru.trim(),
        en: serviceForm.description.en.trim() || serviceForm.description.ru.trim() || serviceForm.shortDescription.ru.trim(),
      },
    };

    setSaving(true);
    try {
      await saveServiceDoc(payload, actorEmail, isNewService);
      setServiceForm(null);
      setNotice('Услуга сохранена в Cloud Firestore.');
      await reload();
      await refreshPublic();
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm || !catForm.name.ru.trim()) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const payload: Category = {
        ...catForm,
        id: catForm.id || generateSafeId('cat'),
        slug: catForm.slug.trim() || slugify(catForm.name.en || catForm.name.ru),
        name: {
          ru: catForm.name.ru.trim(),
          tj: catForm.name.tj.trim() || catForm.name.ru.trim(),
          en: catForm.name.en.trim() || catForm.name.ru.trim(),
        },
        description: {
          ru: catForm.description.ru.trim(),
          tj: catForm.description.tj.trim() || catForm.description.ru.trim(),
          en: catForm.description.en.trim() || catForm.description.ru.trim(),
        },
      };
      await saveCategoryDoc(payload, actorEmail, isNewCat);
      setCatForm(null);
      setNotice('Категория сохранена в Firestore.');
      await reload();
      await refreshPublic();
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E0D5CE] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#453532]">
            Услуги и категории (Firestore)
          </h1>
          <p className="mt-1 text-xs text-[#706460]">
            Публичный каталог обновляется сразу после сохранения изменений.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex border border-[#D8CAC2] bg-white">
            <button
              type="button"
              onClick={() => setTab('services')}
              className={`px-4 py-2 text-xs font-medium cursor-pointer ${tab === 'services' ? 'bg-[#453532] text-white' : 'text-[#453532]'}`}
            >
              Услуги ({services.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('categories')}
              className={`px-4 py-2 text-xs font-medium cursor-pointer ${tab === 'categories' ? 'bg-[#453532] text-white' : 'text-[#453532]'}`}
            >
              Категории ({categories.length})
            </button>
          </div>
          {tab === 'services' ? (
            <button
              type="button"
              onClick={() => {
                setIsNewService(true);
                setServiceForm({ ...EMPTY_SERVICE, categoryId: categories[0]?.id || '', displayOrder: services.length + 1 });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#453532] text-white text-xs sm:text-sm font-medium cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#D6B170]" />
              Добавить услугу
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsNewCat(true);
                setCatForm({
                  id: '',
                  slug: '',
                  name: { ru: '', tj: '', en: '' },
                  description: { ru: '', tj: '', en: '' },
                  displayOrder: categories.length + 1,
                  isActive: true,
                });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#453532] text-white text-xs sm:text-sm font-medium cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#D6B170]" />
              Добавить категорию
            </button>
          )}
        </div>
      </header>

      {notice && <p className="text-xs bg-white border border-[#D6B170] px-4 py-3 text-[#453532]">{notice}</p>}
      {error && <p className="text-xs bg-[#FDECEC] border border-[#F3C6C6] px-4 py-3 text-[#9E2A2B]">{error}</p>}

      {serviceForm && (
        <form onSubmit={(e) => void handleSaveService(e)} className="bg-white border border-[#D8CAC2] p-5 sm:p-6 space-y-5">
          <h2 className="font-display text-2xl font-medium text-[#453532]">
            {isNewService ? 'Новая услуга' : 'Редактировать услугу'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Название (RU)*</label>
              <input
                type="text"
                required
                value={serviceForm.name.ru}
                onChange={(e) => setServiceForm({ ...serviceForm, name: { ...serviceForm.name, ru: e.target.value } })}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Название (TJ)</label>
              <input
                type="text"
                value={serviceForm.name.tj}
                onChange={(e) => setServiceForm({ ...serviceForm, name: { ...serviceForm.name, tj: e.target.value } })}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Название (EN)</label>
              <input
                type="text"
                value={serviceForm.name.en}
                onChange={(e) => setServiceForm({ ...serviceForm, name: { ...serviceForm.name, en: e.target.value } })}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Категория</label>
              <select
                value={serviceForm.categoryId}
                onChange={(e) => setServiceForm({ ...serviceForm, categoryId: e.target.value })}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name.ru}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Цена (TJS)</label>
              <input
                type="number"
                min={0}
                value={serviceForm.price}
                onChange={(e) => setServiceForm({ ...serviceForm, price: Number(e.target.value) })}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Длительность (мин)</label>
              <input
                type="number"
                min={10}
                max={720}
                value={serviceForm.durationMinutes}
                onChange={(e) => setServiceForm({ ...serviceForm, durationMinutes: Number(e.target.value) })}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Порядок отображения</label>
              <input
                type="number"
                min={0}
                value={serviceForm.displayOrder}
                onChange={(e) => setServiceForm({ ...serviceForm, displayOrder: Number(e.target.value) })}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-9 space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">URL фотографии (без Firebase Storage)</label>
                <input
                  type="text"
                  value={serviceForm.imageUrl}
                  onChange={(e) => setServiceForm({ ...serviceForm, imageUrl: e.target.value })}
                  placeholder="https://... или /src/assets/images/..."
                  className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Краткое описание (RU)</label>
                <input
                  type="text"
                  value={serviceForm.shortDescription.ru}
                  onChange={(e) => setServiceForm({ ...serviceForm, shortDescription: { ...serviceForm.shortDescription, ru: e.target.value } })}
                  className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Полное описание (RU)</label>
                <textarea
                  rows={2}
                  value={serviceForm.description.ru}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: { ...serviceForm.description, ru: e.target.value } })}
                  className="w-full p-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
                />
              </div>
            </div>
            <div className="lg:col-span-3">
              <p className="text-xs font-semibold mb-1">Превью</p>
              <div className="aspect-[4/3] border border-[#E0D5CE] bg-[#FAF7F4] overflow-hidden">
                <SafeImage
                  src={serviceForm.imageUrl}
                  alt="Превью услуги"
                  className="w-full h-full object-cover"
                  fallbackLabel="Нет фото"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={serviceForm.isPublished}
                onChange={(e) => setServiceForm({ ...serviceForm, isPublished: e.target.checked })}
              />
              Опубликовано на сайте
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(serviceForm.isFeatured)}
                onChange={(e) => setServiceForm({ ...serviceForm, isFeatured: e.target.checked })}
              />
              Показывать на главной
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setServiceForm(null)} className="px-4 py-2 border border-[#E0D5CE] text-sm cursor-pointer">
              Отмена
            </button>
            <button type="submit" disabled={saving} className="px-6 py-2 bg-[#453532] text-white text-sm font-medium cursor-pointer disabled:opacity-60">
              {saving ? 'Сохранение…' : 'Сохранить'}
            </button>
          </div>
        </form>
      )}

      {catForm && (
        <form onSubmit={(e) => void handleSaveCategory(e)} className="bg-white border border-[#D8CAC2] p-5 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#453532]">
            {isNewCat ? 'Новая категория' : 'Редактировать категорию'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Название (RU)"
              value={catForm.name.ru}
              onChange={(e) => setCatForm({ ...catForm, name: { ...catForm.name, ru: e.target.value } })}
              className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
            />
            <input
              type="text"
              placeholder="Название (TJ)"
              value={catForm.name.tj}
              onChange={(e) => setCatForm({ ...catForm, name: { ...catForm.name, tj: e.target.value } })}
              className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
            />
            <input
              type="text"
              placeholder="Название (EN)"
              value={catForm.name.en}
              onChange={(e) => setCatForm({ ...catForm, name: { ...catForm.name, en: e.target.value } })}
              className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCatForm(null)} className="px-4 py-2 border border-[#E0D5CE] text-sm cursor-pointer">
              Отмена
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 bg-[#453532] text-white text-sm font-medium cursor-pointer">
              Сохранить
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[#706460]">Загрузка Firestore…</div>
      ) : tab === 'services' ? (
        services.length === 0 ? (
          <div className="bg-white border border-[#E0D5CE] p-10 text-center text-sm text-[#706460]">
            В Firestore пока нет услуг. Нажмите «Добавить услугу» или загрузите стартовый каталог в разделе «Настройки».
          </div>
        ) : (
          <div className="space-y-3">
            {services.map((s) => (
              <article key={s.id} className="bg-white border border-[#E0D5CE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <SafeImage
                    src={s.imageUrl}
                    alt={s.name.ru}
                    className="h-14 w-20 object-cover border border-[#EAE2DC] shrink-0 bg-[#FAF7F4]"
                    fallbackLabel="MR"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#453532] truncate">{s.name.ru}</h3>
                    <p className="text-xs text-[#706460] tabular-nums">
                      {formatPriceTjs(s.price, 'ru')} · {s.durationMinutes} мин · {s.isPublished ? 'Опубликовано' : 'Черновик'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewService(false);
                      setServiceForm(s);
                    }}
                    className="px-3.5 py-2 border border-[#E0D5CE] text-xs font-medium text-[#453532] hover:bg-[#FAF7F4] cursor-pointer"
                  >
                    Изменить
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'service', id: s.id, name: s.name.ru })}
                    className="p-2 border border-[#E0D5CE] text-[#9E2A2B] hover:bg-[#FDECEC] cursor-pointer"
                    aria-label="Удалить услугу"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : categories.length === 0 ? (
        <div className="bg-white border border-[#E0D5CE] p-10 text-center text-sm text-[#706460]">
          Категории пока не добавлены.
        </div>
      ) : (
        <div className="space-y-3">
          {categories.map((c) => (
            <article key={c.id} className="bg-white border border-[#E0D5CE] p-4 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-[#453532]">{c.name.ru}</h3>
                <p className="text-xs text-[#706460]">{c.name.tj} · {c.name.en}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewCat(false);
                    setCatForm(c);
                  }}
                  className="px-3.5 py-2 border border-[#E0D5CE] text-xs font-medium cursor-pointer"
                >
                  Изменить
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ type: 'category', id: c.id, name: c.name.ru })}
                  className="p-2 border border-[#E0D5CE] text-[#9E2A2B] hover:bg-[#FDECEC] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить элемент?"
        message={`«${deleteTarget?.name ?? ''}» будет удалён из Cloud Firestore.`}
        confirmLabel="Удалить"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          void (async () => {
            if (!deleteTarget) return;
            try {
              if (deleteTarget.type === 'service') await deleteServiceDoc(deleteTarget.id, actorEmail);
              else await deleteCategoryDoc(deleteTarget.id, actorEmail);
              setNotice('Удалено из Firestore.');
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
