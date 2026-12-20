import { useMemo, useRef, useState } from 'react';
import { Download, Phone, Plus, Search, Trash2, Upload } from 'lucide-react';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { useAdminCrm } from '@/src/contexts/AdminCrmContext';
import {
  buildCrmBackup,
  markBackupCompleted,
  restoreCrmBackup,
  validateAndPreviewBackup,
  type ParsedBackupPreview,
} from '@/src/services/local-crm/crmStore';
import type { LocalClient } from '@/src/types';
import {
  formatTajikPhoneDisplay,
  generateSafeId,
  isValidTajikPhone,
  normalizeTajikPhone,
  toTelHref,
} from '@/src/utils/validators';

export function AdminClientsPage() {
  const { clients, bookings, lastBackupAt, setClientsList, reloadFromStorage } = useAdminCrm();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+992 ');
  const [telegram, setTelegram] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LocalClient | null>(null);

  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [importPreview, setImportPreview] = useState<ParsedBackupPreview | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (!q) return true;
      return `${c.fullName} ${c.phone} ${c.telegram || ''} ${c.notes}`.toLowerCase().includes(q);
    });
  }, [clients, search]);

  const openCreate = () => {
    setEditingId(null);
    setFullName('');
    setPhone('+992 ');
    setTelegram('');
    setNotes('');
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (c: LocalClient) => {
    setEditingId(c.id);
    setFullName(c.fullName);
    setPhone(c.phone);
    setTelegram(c.telegram || '');
    setNotes(c.notes);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (fullName.trim().length < 2) {
      setFormError('Введите имя клиента.');
      return;
    }
    if (!isValidTajikPhone(phone)) {
      setFormError('Введите номер в формате +992 XX XXX XX XX.');
      return;
    }

    const normalizedPhone = formatTajikPhoneDisplay(normalizeTajikPhone(phone));
    const nowIso = new Date().toISOString();

    if (editingId) {
      const next = clients.map((c) =>
        c.id === editingId
          ? {
              ...c,
              fullName: fullName.trim(),
              phone: normalizedPhone,
              telegram: telegram.trim() || undefined,
              notes: notes.trim(),
              updatedAt: nowIso,
            }
          : c,
      );
      if (setClientsList(next)) setFormOpen(false);
    } else {
      const duplicate = clients.find(
        (c) => c.phone.replace(/\D/g, '') === normalizedPhone.replace(/\D/g, ''),
      );
      if (duplicate) {
        setFormError(`Клиент с таким номером уже существует: ${duplicate.fullName}.`);
        return;
      }
      const next: LocalClient = {
        id: generateSafeId('cli'),
        fullName: fullName.trim(),
        phone: normalizedPhone,
        telegram: telegram.trim() || undefined,
        notes: notes.trim(),
        totalVisits: 0,
        lastVisitDate: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      if (setClientsList([next, ...clients])) setFormOpen(false);
    }
  };

  const handleExport = () => {
    const payload = buildCrmBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mijmary-crm-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    markBackupCompleted();
    reloadFromStorage();
    setBackupNotice('Резервная копия JSON сохранена на устройство.');
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupNotice(null);
    const raw = await file.text();
    const preview = validateAndPreviewBackup(raw);
    setImportPreview(preview);
    e.target.value = '';
  };

  const applyImport = (mode: 'merge' | 'replace') => {
    if (!importPreview?.payload) return;
    try {
      restoreCrmBackup(importPreview.payload, mode);
      reloadFromStorage();
      setImportPreview(null);
      setBackupNotice(
        mode === 'replace'
          ? 'Локальная CRM полностью восстановлена из резервной копии.'
          : 'Данные из резервной копии объединены с текущей CRM.',
      );
    } catch (err) {
      setBackupNotice(err instanceof Error ? err.message : 'Ошибка восстановления.');
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E0D5CE] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#453532]">
            Клиенты CRM (только локально)
          </h1>
          <p className="mt-1 text-xs text-[#706460] leading-relaxed">
            Персональные данные клиентов хранятся исключительно в localStorage этого браузера и никогда не отправляются в Firestore или Realtime Database.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#D8CAC2] bg-white text-xs sm:text-sm font-medium text-[#453532] hover:bg-[#FAF7F4] cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#967334]" />
            Экспорт JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#D8CAC2] bg-white text-xs sm:text-sm font-medium text-[#453532] hover:bg-[#FAF7F4] cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[#967334]" />
            Импорт JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleFileSelected(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#453532] text-white text-xs sm:text-sm font-medium hover:bg-[#332624] cursor-pointer"
          >
            <Plus className="h-4 w-4 text-[#D6B170]" />
            Добавить
          </button>
        </div>
      </header>

      <div className="bg-[#F7E6E4]/65 border border-[#E7D4D1] px-4 py-3 text-xs text-[#5E4744] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span>
          Автоматической синхронизации между устройствами нет. Регулярно сохраняйте JSON-копию.
        </span>
        <span className="tabular-nums font-medium shrink-0">
          Бэкап: {lastBackupAt ? new Date(lastBackupAt).toLocaleDateString('ru-RU') : 'не выполнялся'}
        </span>
      </div>

      {backupNotice && (
        <p className="text-xs bg-white border border-[#D6B170] px-4 py-3 text-[#453532]">{backupNotice}</p>
      )}

      {importPreview && (
        <div className="bg-white border border-[#D6B170] p-5 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#453532]">Предпросмотр импорта</h2>
          {!importPreview.valid || !importPreview.payload ? (
            <div className="space-y-3">
              <p className="text-sm text-[#9E2A2B]">{importPreview.error}</p>
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="px-4 py-2 border border-[#E0D5CE] text-xs font-medium cursor-pointer"
              >
                Закрыть
              </button>
            </div>
          ) : (
            <div className="space-y-3 text-sm">
              <p className="text-[#5C4E4A]">
                Дата копии: <strong>{new Date(importPreview.payload.exportedAt).toLocaleString('ru-RU')}</strong> · Клиентов: <strong>{importPreview.payload.clients.length}</strong> (совпадений: {importPreview.duplicateClients}) · Записей: <strong>{importPreview.payload.bookings.length}</strong> (совпадений: {importPreview.duplicateBookings}).
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyImport('merge')}
                  className="px-4 py-2 bg-[#453532] text-white text-xs font-medium cursor-pointer"
                >
                  Объединить с текущими
                </button>
                <button
                  type="button"
                  onClick={() => applyImport('replace')}
                  className="px-4 py-2 border border-[#9E2A2B] text-[#9E2A2B] text-xs font-medium cursor-pointer"
                >
                  Заменить полностью
                </button>
                <button
                  type="button"
                  onClick={() => setImportPreview(null)}
                  className="px-4 py-2 border border-[#E0D5CE] text-xs font-medium cursor-pointer"
                >
                  Отмена
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {formOpen && (
        <form onSubmit={handleSave} className="bg-white border border-[#D8CAC2] p-5 space-y-4">
          <h2 className="font-display text-2xl font-medium text-[#453532]">
            {editingId ? 'Редактировать клиента' : 'Новый клиент'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">ФИО / имя</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Телефон (+992)</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Telegram (@username)</label>
              <input
                type="text"
                value={telegram}
                onChange={(e) => setTelegram(e.target.value)}
                placeholder="@client"
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Заметка</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              />
            </div>
          </div>
          {formError && <p className="text-xs text-[#9E2A2B]">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 border border-[#E0D5CE] text-sm cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-[#453532] text-white text-sm font-medium cursor-pointer"
            >
              Сохранить
            </button>
          </div>
        </form>
      )}

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-[#706460] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск клиента по имени или телефону…"
          className="w-full h-10 pl-10 pr-3 bg-white border border-[#E0D5CE] text-sm focus:border-[#967334] focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E0D5CE] p-12 text-center text-sm text-[#706460]">
          Локальная база клиентов пуста. Добавьте первого клиента или импортируйте JSON-копию.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((c) => {
            const clientBookings = bookings.filter((b) => b.clientId === c.id || b.clientPhone === c.phone);
            return (
              <article key={c.id} className="bg-white border border-[#E0D5CE] p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-[#453532]">{c.fullName}</h3>
                    <p className="text-xs text-[#706460] tabular-nums">{c.phone}</p>
                    {c.telegram && <p className="text-xs text-[#967334]">{c.telegram}</p>}
                  </div>
                  <span className="text-xs text-[#706460] tabular-nums shrink-0">
                    Визитов: {c.totalVisits} · Записей: {clientBookings.length}
                  </span>
                </div>
                {c.notes && <p className="text-xs text-[#5C4E4A] bg-[#FAF7F4] p-2.5">{c.notes}</p>}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAE2DC]">
                  <span className="text-[11px] text-[#706460] tabular-nums">
                    Последний визит: {c.lastVisitDate || 'нет данных'}
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={toTelHref(c.phone)}
                      className="h-8 px-2.5 border border-[#E0D5CE] inline-flex items-center gap-1 text-xs text-[#453532] hover:bg-[#FAF7F4]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#967334]" />
                      Звонок
                    </a>
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="h-8 px-3 border border-[#E0D5CE] text-xs font-medium text-[#453532] hover:bg-[#FAF7F4] cursor-pointer"
                    >
                      Изменить
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="h-8 px-2 border border-[#E0D5CE] text-[#9E2A2B] hover:bg-[#FDECEC] cursor-pointer"
                      aria-label="Удалить клиента"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить клиента?"
        message={`Карточка «${deleteTarget?.fullName ?? ''}» будет удалена из этого браузера. Перед массовой очисткой сделайте экспорт JSON.`}
        confirmLabel="Удалить"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) setClientsList(clients.filter((c) => c.id !== deleteTarget.id));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
