import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { SafeImage } from '@/src/components/common/SafeImage';
import { useAuth } from '@/src/contexts/AuthContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { DEFAULT_AVAILABILITY } from '@/src/data/demoData';
import { getFriendlyFirebaseError } from '@/src/services/firebase/errorHandler';
import {
  deleteMasterDoc,
  loadAdminCatalog,
  saveMasterDoc,
} from '@/src/services/firestore/catalogService';
import {
  fetchAllAvailability,
  saveSpecialistAvailability,
} from '@/src/services/realtime/availabilityService';
import type { MasterAvailability, MasterProfile } from '@/src/types';
import { generateSafeId, slugify } from '@/src/utils/validators';

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const DAY_NAMES: Record<(typeof DAY_KEYS)[number], string> = {
  mon: 'Понедельник',
  tue: 'Вторник',
  wed: 'Среда',
  thu: 'Четверг',
  fri: 'Пятница',
  sat: 'Суббота',
  sun: 'Воскресенье',
};

export function AdminMastersPage() {
  const { user } = useAuth();
  const { refresh: refreshPublic } = useStudioData();
  const actorEmail = user?.email || 'admin@mm.tj';

  const [masters, setMasters] = useState<MasterProfile[]>([]);
  const [availabilityMap, setAvailabilityMap] = useState<Record<string, MasterAvailability>>({});
  const [availSource, setAvailSource] = useState<'rtdb' | 'local'>('local');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<MasterProfile | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [specInput, setSpecInput] = useState('');
  const [scheduleMasterId, setScheduleMasterId] = useState<string | null>(null);
  const [scheduleDraft, setScheduleDraft] = useState<MasterAvailability>(DEFAULT_AVAILABILITY);
  const [dayOffInput, setDayOffInput] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MasterProfile | null>(null);

  const reload = async () => {
    setLoading(true);
    setError(null);
    try {
      const [catalog, avail] = await Promise.all([loadAdminCatalog(), fetchAllAvailability()]);
      setMasters(catalog.masters);
      setAvailabilityMap(avail.data);
      setAvailSource(avail.source);
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reload();
  }, []);

  const handleSaveMaster = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    setError(null);
    setNotice(null);
    try {
      const payload: MasterProfile = {
        ...editing,
        id: editing.id || generateSafeId('master'),
        slug: editing.slug.trim() || slugify(editing.name),
        position: {
          ru: editing.position.ru.trim(),
          tj: editing.position.tj.trim() || editing.position.ru.trim(),
          en: editing.position.en.trim() || editing.position.ru.trim(),
        },
        biography: {
          ru: editing.biography.ru.trim(),
          tj: editing.biography.tj.trim() || editing.biography.ru.trim(),
          en: editing.biography.en.trim() || editing.biography.ru.trim(),
        },
        specializations: specInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      await saveMasterDoc(payload, actorEmail, isNew);
      setEditing(null);
      setNotice('Профиль мастера сохранён в Cloud Firestore.');
      await reload();
      await refreshPublic();
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    }
  };

  const handleSaveSchedule = async () => {
    if (!scheduleMasterId) return;
    setError(null);
    setNotice(null);
    try {
      const res = await saveSpecialistAvailability(scheduleMasterId, scheduleDraft);
      setNotice(
        res.savedTo === 'rtdb'
          ? 'График сохранён в Firebase Realtime Database.'
          : 'График сохранён локально (VITE_FIREBASE_DATABASE_URL ещё не задан для Realtime Database).',
      );
      setScheduleMasterId(null);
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
            Мастера и графики работы
          </h1>
          <p className="mt-1 text-xs text-[#706460]">
            Профили хранятся в Firestore · Источник графиков:{' '}
            <strong>{availSource === 'rtdb' ? 'Firebase Realtime Database' : 'локальный кэш (RTDB не подключена)'}</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setSpecInput('');
            setEditing({
              id: '',
              slug: '',
              name: '',
              position: { ru: '', tj: '', en: '' },
              biography: { ru: '', tj: '', en: '' },
              experienceYears: 3,
              specializations: [],
              serviceIds: [],
              portraitUrl: '',
              portfolioUrls: [],
              isActive: true,
              displayOrder: masters.length + 1,
            });
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#453532] text-white text-sm font-medium cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#D6B170]" />
          Добавить мастера
        </button>
      </header>

      {notice && <p className="text-xs bg-white border border-[#D6B170] px-4 py-3 text-[#453532]">{notice}</p>}
      {error && <p className="text-xs bg-[#FDECEC] border border-[#F3C6C6] px-4 py-3 text-[#9E2A2B]">{error}</p>}

      {editing && (
        <form onSubmit={(e) => void handleSaveMaster(e)} className="bg-white border border-[#D8CAC2] p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#453532]">
            {isNew ? 'Новый мастер' : 'Редактировать мастера'}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-9 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Имя и фамилия"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
                />
                <input
                  type="text"
                  placeholder="Должность (RU)"
                  value={editing.position.ru}
                  onChange={(e) => setEditing({ ...editing, position: { ...editing.position, ru: e.target.value } })}
                  className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
                />
                <input
                  type="number"
                  min={0}
                  max={60}
                  placeholder="Стаж (лет)"
                  value={editing.experienceYears}
                  onChange={(e) => setEditing({ ...editing, experienceYears: Number(e.target.value) })}
                  className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums"
                />
              </div>
              <input
                type="text"
                placeholder="Специализации через запятую"
                value={specInput}
                onChange={(e) => setSpecInput(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              />
              <input
                type="text"
                placeholder="URL портрета (https://... или /src/assets/images/...)"
                value={editing.portraitUrl}
                onChange={(e) => setEditing({ ...editing, portraitUrl: e.target.value })}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              />
              <textarea
                rows={3}
                placeholder="Биография (RU)"
                value={editing.biography.ru}
                onChange={(e) => setEditing({ ...editing, biography: { ...editing.biography, ru: e.target.value } })}
                className="w-full p-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              />
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                />
                Активен на сайте
              </label>
            </div>
            <div className="lg:col-span-3">
              <div className="arch-frame aspect-[3/4] border border-[#E0D5CE] overflow-hidden bg-[#FAF7F4]">
                <SafeImage src={editing.portraitUrl} alt="Портрет" objectPosition="top" className="w-full h-full object-cover" fallbackLabel="Нет фото" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border border-[#E0D5CE] text-sm cursor-pointer">
              Отмена
            </button>
            <button type="submit" className="px-6 py-2 bg-[#453532] text-white text-sm font-medium cursor-pointer">
              Сохранить
            </button>
          </div>
        </form>
      )}

      {scheduleMasterId && (
        <div className="bg-white border border-[#D6B170] p-5 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#453532]">
            График работы мастера
          </h2>
          <div className="space-y-2">
            {DAY_KEYS.map((key) => {
              const d = scheduleDraft.workingHours[key] || { enabled: false, start: '09:00', end: '19:00' };
              return (
                <div key={key} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center border-b border-[#F0EAE5] pb-2 text-xs">
                  <label className="sm:col-span-3 inline-flex items-center gap-2 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={d.enabled}
                      onChange={(e) =>
                        setScheduleDraft({
                          ...scheduleDraft,
                          workingHours: {
                            ...scheduleDraft.workingHours,
                            [key]: { ...d, enabled: e.target.checked },
                          },
                        })
                      }
                    />
                    {DAY_NAMES[key]}
                  </label>
                  <div className="sm:col-span-4 flex items-center gap-2">
                    <input
                      type="time"
                      disabled={!d.enabled}
                      value={d.start}
                      onChange={(e) =>
                        setScheduleDraft({
                          ...scheduleDraft,
                          workingHours: { ...scheduleDraft.workingHours, [key]: { ...d, start: e.target.value } },
                        })
                      }
                      className="h-8 px-2 border border-[#E0D5CE] disabled:opacity-40"
                    />
                    <span>—</span>
                    <input
                      type="time"
                      disabled={!d.enabled}
                      value={d.end}
                      onChange={(e) =>
                        setScheduleDraft({
                          ...scheduleDraft,
                          workingHours: { ...scheduleDraft.workingHours, [key]: { ...d, end: e.target.value } },
                        })
                      }
                      className="h-8 px-2 border border-[#E0D5CE] disabled:opacity-40"
                    />
                  </div>
                  <div className="sm:col-span-5 flex items-center gap-2">
                    <span className="text-[#706460]">Перерыв:</span>
                    <input
                      type="time"
                      disabled={!d.enabled}
                      value={d.breakStart || ''}
                      onChange={(e) =>
                        setScheduleDraft({
                          ...scheduleDraft,
                          workingHours: { ...scheduleDraft.workingHours, [key]: { ...d, breakStart: e.target.value } },
                        })
                      }
                      className="h-8 px-2 border border-[#E0D5CE] disabled:opacity-40"
                    />
                    <input
                      type="time"
                      disabled={!d.enabled}
                      value={d.breakEnd || ''}
                      onChange={(e) =>
                        setScheduleDraft({
                          ...scheduleDraft,
                          workingHours: { ...scheduleDraft.workingHours, [key]: { ...d, breakEnd: e.target.value } },
                        })
                      }
                      className="h-8 px-2 border border-[#E0D5CE] disabled:opacity-40"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold text-[#453532]">Выходные даты</p>
            <div className="flex gap-2">
              <input
                type="date"
                value={dayOffInput}
                onChange={(e) => setDayOffInput(e.target.value)}
                className="h-9 px-3 border border-[#D8CAC2] text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (dayOffInput && !scheduleDraft.daysOff.includes(dayOffInput)) {
                    setScheduleDraft({ ...scheduleDraft, daysOff: [...scheduleDraft.daysOff, dayOffInput] });
                    setDayOffInput('');
                  }
                }}
                className="px-3 h-9 border border-[#D8CAC2] text-xs font-medium cursor-pointer"
              >
                Добавить выходной
              </button>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {scheduleDraft.daysOff.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setScheduleDraft({ ...scheduleDraft, daysOff: scheduleDraft.daysOff.filter((x) => x !== d) })}
                  className="px-2.5 py-1 bg-[#FAF7F4] border border-[#E0D5CE] cursor-pointer"
                >
                  {d} ×
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setScheduleMasterId(null)} className="px-4 py-2 border border-[#E0D5CE] text-sm cursor-pointer">
              Отмена
            </button>
            <button type="button" onClick={() => void handleSaveSchedule()} className="px-5 py-2 bg-[#453532] text-white text-sm font-medium cursor-pointer">
              Сохранить график
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-[#706460]">Загрузка…</div>
      ) : masters.length === 0 ? (
        <div className="bg-white border border-[#E0D5CE] p-10 text-center text-sm text-[#706460]">
          В Firestore пока нет мастеров.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {masters.map((m) => (
            <article key={m.id} className="bg-white border border-[#E0D5CE] p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <SafeImage
                  src={m.portraitUrl}
                  alt={m.name}
                  objectPosition="top"
                  className="h-16 w-14 object-cover border border-[#EAE2DC] shrink-0"
                  fallbackLabel={m.name}
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#453532] truncate">{m.name}</h3>
                  <p className="text-xs text-[#706460] truncate">{m.position.ru}</p>
                  <p className="text-[11px] text-[#706460]">{m.isActive ? 'Активен' : 'Скрыт'}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setScheduleMasterId(m.id);
                    setScheduleDraft(availabilityMap[m.id] || DEFAULT_AVAILABILITY);
                  }}
                  className="px-3 py-1.5 border border-[#D8CAC2] text-xs font-medium cursor-pointer"
                >
                  График
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsNew(false);
                    setSpecInput(m.specializations.join(', '));
                    setEditing(m);
                  }}
                  className="px-3 py-1.5 border border-[#E0D5CE] text-xs font-medium cursor-pointer"
                >
                  Изменить
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(m)}
                  className="p-1.5 border border-[#E0D5CE] text-[#9E2A2B] hover:bg-[#FDECEC] cursor-pointer"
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
        title="Удалить мастера?"
        message={`Профиль «${deleteTarget?.name ?? ''}» будет удалён из Cloud Firestore.`}
        confirmLabel="Удалить"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          void (async () => {
            if (!deleteTarget) return;
            try {
              await deleteMasterDoc(deleteTarget.id, actorEmail);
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
