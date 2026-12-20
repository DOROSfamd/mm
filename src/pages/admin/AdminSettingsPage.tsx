import { useEffect, useState } from 'react';
import { Database, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/src/contexts/AuthContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { DEMO_SETTINGS } from '@/src/data/demoData';
import { getFriendlyFirebaseError } from '@/src/services/firebase/errorHandler';
import {
  loadAdminCatalog,
  saveSettingsDoc,
  seedInitialFirestoreCatalog,
} from '@/src/services/firestore/catalogService';
import type { AdminAuditEntry, StudioSettings } from '@/src/types';
import { AUTHORIZED_OWNER_EMAIL } from '@/src/utils/validators';

export function AdminSettingsPage() {
  const { user } = useAuth();
  const { refresh: refreshPublic } = useStudioData();
  const actorEmail = user?.email || AUTHORIZED_OWNER_EMAIL;

  const [form, setForm] = useState<StudioSettings>(DEMO_SETTINGS);
  const [auditLogs, setAuditLogs] = useState<AdminAuditEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const data = await loadAdminCatalog();
      setForm(data.settings);
      setAuditLogs(data.auditLogs);
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await saveSettingsDoc(form, actorEmail);
      setNotice('Настройки студии сохранены в Cloud Firestore.');
      await refreshPublic();
      await loadData();
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setError(null);
    setNotice(null);
    try {
      await seedInitialFirestoreCatalog(actorEmail);
      setNotice('Стартовый каталог (Худжанд, Rudaki Plaza) успешно записан в Firestore!');
      await refreshPublic();
      await loadData();
    } catch (err) {
      setError(getFriendlyFirebaseError(err));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="border-b border-[#E0D5CE] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#453532]">
          Настройки студии и права доступа
        </h1>
        <p className="mt-1 text-xs text-[#706460]">
          Все контактные данные, адрес Rudaki Plaza в Худжанде и ссылки для кнопки «Позвонить».
        </p>
      </header>

      {notice && <p className="text-xs bg-white border border-[#D6B170] px-4 py-3 text-[#453532]">{notice}</p>}
      {error && <p className="text-xs bg-[#FDECEC] border border-[#F3C6C6] px-4 py-3 text-[#9E2A2B]">{error}</p>}

      {/* Explicit one-time Firestore seed */}
      <section className="bg-white border border-[#E0D5CE] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Database className="h-5 w-5 text-[#967334] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-semibold text-[#453532]">Инициализация стартового каталога в Firestore</h2>
            <p className="text-xs text-[#706460] mt-0.5">
              Однократно записывает категории, услуги, мастеров, галерею и настройки (Худжанд, Rudaki Plaza) в вашу базу Cloud Firestore.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={seeding}
          onClick={() => void handleSeed()}
          className="px-4 py-2.5 bg-[#453532] text-white text-xs font-medium hover:bg-[#332624] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
        >
          {seeding ? 'Запись…' : 'Загрузить стартовые данные'}
        </button>
      </section>

      <form onSubmit={(e) => void handleSave(e)} className="bg-white border border-[#E0D5CE] p-5 sm:p-6 space-y-5">
        <h2 className="font-display text-2xl font-medium text-[#453532]">Контакты и сайт</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Телефон для кнопки «Позвонить»</label>
            <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp</label>
            <input type="tel" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Telegram username (без @)</label>
            <input type="text" value={form.telegramHandle} onChange={(e) => setForm({ ...form, telegramHandle: e.target.value })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Instagram URL</label>
            <input type="url" value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Google Maps URL</label>
            <input type="url" value={form.mapsUrl} onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Здание</label>
            <input type="text" value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Адрес (RU)</label>
            <input type="text" value={form.address.ru} onChange={(e) => setForm({ ...form, address: { ...form.address, ru: e.target.value } })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Адрес (TJ)</label>
            <input type="text" value={form.address.tj} onChange={(e) => setForm({ ...form, address: { ...form.address, tj: e.target.value } })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Адрес (EN)</label>
            <input type="text" value={form.address.en} onChange={(e) => setForm({ ...form, address: { ...form.address, en: e.target.value } })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">URL логотипа</label>
            <input type="text" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">URL главного фото (Hero)</label>
            <input type="text" value={form.heroImageUrl} onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })} className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm" />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="px-6 py-2.5 bg-[#453532] text-white text-sm font-medium cursor-pointer disabled:opacity-60">
            {saving ? 'Сохранение…' : 'Сохранить настройки'}
          </button>
        </div>
      </form>

      {/* Owner Access Model */}
      <section className="bg-white border border-[#E0D5CE] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#967334]" />
          <h2 className="font-display text-2xl font-medium text-[#453532]">Модель доступа</h2>
        </div>
        <p className="text-xs text-[#706460] leading-relaxed">
          На текущем этапе доступ к записи в Firestore и Realtime Database разрешён только подтверждённому владельцу <strong>{AUTHORIZED_OWNER_EMAIL}</strong>. Публичная регистрация и самостоятельная выдача ролей отключены правилами безопасности.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
          <div className="border border-[#EAE2DC] bg-[#FAF7F4] p-3.5">
            <p className="font-semibold text-[#453532]">Владелец (Owner) — активно</p>
            <p className="text-[#706460] mt-1">Полный доступ к каталогу, мастерам, графикам, галерее, настройкам и локальной CRM.</p>
          </div>
          <div className="border border-[#EAE2DC] bg-[#FAF7F4] p-3.5">
            <p className="font-semibold text-[#453532]">Менеджер (Manager) — зарезервировано</p>
            <p className="text-[#706460] mt-1">В будущей версии: управление записями и клиентами без доступа к настройкам владельца.</p>
          </div>
        </div>
      </section>

      {/* Audit Log */}
      <section className="bg-white border border-[#E0D5CE] p-5 space-y-3">
        <h2 className="font-display text-2xl font-medium text-[#453532]">Журнал изменений (adminAudit)</h2>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-[#706460]">Записи аудита появятся после первых изменений в Firestore.</p>
        ) : (
          <div className="divide-y divide-[#EAE2DC] max-h-64 overflow-y-auto text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-2 flex items-center justify-between gap-4">
                <span className="text-[#453532]">{log.summary}</span>
                <span className="text-[#706460] tabular-nums shrink-0">{log.createdAt.slice(0, 16).replace('T', ' ')}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
