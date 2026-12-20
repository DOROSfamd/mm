import { useMemo, useState } from 'react';
import { Check, Copy, Plus, Search, Send, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { useAdminCrm } from '@/src/contexts/AdminCrmContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { DICTIONARY } from '@/src/i18n/translations';
import { resolveAvailability } from '@/src/services/realtime/availabilityService';
import type { BookingStatus, LocalBooking } from '@/src/types';
import {
  buildTelegramBookingUrl,
  detectBookingConflict,
  formatPriceTjs,
  formatTajikPhoneDisplay,
  generateSafeId,
  getTodayIso,
  isValidTajikPhone,
  normalizeTajikPhone,
  sanitizeTelegramHandle,
  toTelHref,
} from '@/src/utils/validators';

const ALL_STATUSES: BookingStatus[] = [
  'new',
  'contacted',
  'waiting',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
];

export function AdminBookingsPage() {
  const { bookings, setBookingsList, clients, setClientsList } = useAdminCrm();
  const { services, masters, settings, availabilityMap } = useStudioData();
  const statusLabels = DICTIONARY.ru.statusLabels;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [masterFilter, setMasterFilter] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('+992 ');
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  const [masterId, setMasterId] = useState(masters[0]?.id || '');
  const [date, setDate] = useState(getTodayIso());
  const [time, setTime] = useState('11:00');
  const [status, setStatus] = useState<BookingStatus>('new');
  const [notes, setNotes] = useState('');
  const [source, setSource] = useState<LocalBooking['source']>('telegram_manual');
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LocalBooking | null>(null);

  const tgHandle = sanitizeTelegramHandle(settings.telegramHandle);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...bookings]
      .filter((b) => {
        if (statusFilter !== 'all' && b.status !== statusFilter) return false;
        if (masterFilter !== 'all' && b.masterId !== masterFilter) return false;
        if (!q) return true;
        return `${b.clientName} ${b.clientPhone} ${b.serviceName} ${b.masterName}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  }, [bookings, search, statusFilter, masterFilter]);

  const openCreate = () => {
    setEditingId(null);
    setClientName('');
    setClientPhone('+992 ');
    setServiceId(services[0]?.id || '');
    setMasterId(masters[0]?.id || '');
    setDate(getTodayIso());
    setTime('11:00');
    setStatus('new');
    setNotes('');
    setSource('telegram_manual');
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (b: LocalBooking) => {
    setEditingId(b.id);
    setClientName(b.clientName);
    setClientPhone(b.clientPhone);
    setServiceId(b.serviceId || services[0]?.id || '');
    setMasterId(b.masterId || masters[0]?.id || '');
    setDate(b.date);
    setTime(b.confirmedTime || b.time);
    setStatus(b.status);
    setNotes(b.notes);
    setSource(b.source);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (clientName.trim().length < 2) {
      setFormError('Введите имя клиента.');
      return;
    }
    if (!isValidTajikPhone(clientPhone)) {
      setFormError('Введите номер в формате +992 XX XXX XX XX.');
      return;
    }

    const service = services.find((s) => s.id === serviceId);
    const master = masters.find((m) => m.id === masterId);
    const durationMinutes = service?.durationMinutes ?? 60;

    if (masterId && status !== 'cancelled' && status !== 'no_show') {
      const conflict = detectBookingConflict({
        date,
        time,
        durationMinutes,
        masterId,
        existingBookings: bookings,
        excludeBookingId: editingId ?? undefined,
        availability: resolveAvailability(masterId, availabilityMap),
      });
      if (conflict.hasConflict) {
        const msgMap = {
          day_off: 'Выбранный день является выходным у этого мастера.',
          outside_hours: 'Время выходит за рамки рабочего графика мастера.',
          during_break: 'Выбранное время пересекается с перерывом мастера.',
          overlap: `Конфликт времени с записью: ${conflict.conflictingBooking?.clientName} (${conflict.conflictingBooking?.time}).`,
        };
        setFormError(msgMap[conflict.reason || 'overlap']);
        return;
      }
    }

    const normalizedPhone = formatTajikPhoneDisplay(normalizeTajikPhone(clientPhone));
    const nowIso = new Date().toISOString();

    // Auto-link or create local client record in strict localStorage CRM
    const existingClient = clients.find(
      (c) => c.phone.replace(/\D/g, '') === normalizedPhone.replace(/\D/g, ''),
    );
    let linkedClientId = existingClient?.id;
    if (!existingClient) {
      const newClientId = generateSafeId('cli');
      linkedClientId = newClientId;
      setClientsList([
        {
          id: newClientId,
          fullName: clientName.trim(),
          phone: normalizedPhone,
          notes: '',
          totalVisits: status === 'completed' ? 1 : 0,
          lastVisitDate: status === 'completed' ? date : null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        ...clients,
      ]);
    }

    const record: LocalBooking = {
      id: editingId || generateSafeId('bk'),
      clientId: linkedClientId,
      clientName: clientName.trim(),
      clientPhone: normalizedPhone,
      serviceId: service?.id || serviceId,
      serviceName: service?.name.ru || 'Услуга',
      servicePrice: service?.price ?? 0,
      durationMinutes,
      masterId: master?.id || masterId,
      masterName: master?.name || 'Любой мастер',
      date,
      time,
      confirmedTime: status === 'confirmed' || status === 'completed' ? time : undefined,
      status,
      notes: notes.trim(),
      source,
      createdAt: editingId ? bookings.find((b) => b.id === editingId)?.createdAt || nowIso : nowIso,
      updatedAt: nowIso,
    };

    const nextBookings = editingId
      ? bookings.map((b) => (b.id === editingId ? record : b))
      : [record, ...bookings];

    if (setBookingsList(nextBookings)) {
      setFormOpen(false);
    }
  };

  const quickUpdateStatus = (bookingId: string, nextStatus: BookingStatus) => {
    const nowIso = new Date().toISOString();
    const target = bookings.find((b) => b.id === bookingId);
    const nextBookings = bookings.map((b) =>
      b.id === bookingId
        ? {
            ...b,
            status: nextStatus,
            confirmedTime: nextStatus === 'confirmed' ? b.confirmedTime || b.time : b.confirmedTime,
            updatedAt: nowIso,
          }
        : b,
    );
    setBookingsList(nextBookings);

    if (nextStatus === 'completed' && target?.clientId) {
      setClientsList(
        clients.map((c) =>
          c.id === target.clientId
            ? {
                ...c,
                totalVisits: c.totalVisits + 1,
                lastVisitDate: target.date,
                updatedAt: nowIso,
              }
            : c,
        ),
      );
    }
  };

  const handleCopySummary = async (b: LocalBooking) => {
    const txt = `Запись в MijMary Rose (Rudaki Plaza, Худжанд)\nКлиент: ${b.clientName}\nУслуга: ${b.serviceName}\nМастер: ${b.masterName}\nДата: ${b.date}\nВремя: ${b.confirmedTime || b.time}\nЦена: ${formatPriceTjs(b.servicePrice, 'ru')}`;
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedId(b.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E0D5CE] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#453532]">
            Журнал записей (локально)
          </h1>
          <p className="mt-1 text-xs text-[#706460] leading-relaxed">
            Заявки из Telegram вносятся вручную после получения сообщения в @{tgHandle}. Данные хранятся только в этом браузере.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-4 w-4 text-[#D6B170]" />
          Добавить запись
        </button>
      </header>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-[#706460] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по имени, телефону, услуге…"
            className="w-full h-10 pl-10 pr-3 bg-white border border-[#E0D5CE] text-sm focus:border-[#967334] focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
          className="h-10 px-3 bg-white border border-[#E0D5CE] text-sm text-[#453532] focus:border-[#967334] focus:outline-none"
        >
          <option value="all">Все статусы</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {statusLabels[st]}
            </option>
          ))}
        </select>
        <select
          value={masterFilter}
          onChange={(e) => setMasterFilter(e.target.value)}
          className="h-10 px-3 bg-white border border-[#E0D5CE] text-sm text-[#453532] focus:border-[#967334] focus:outline-none"
        >
          <option value="all">Все мастера</option>
          {masters.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Create/Edit inline form */}
      {formOpen && (
        <form onSubmit={handleSave} className="bg-white border border-[#D8CAC2] p-5 sm:p-6 space-y-5">
          <h2 className="font-display text-2xl font-medium text-[#453532]">
            {editingId ? 'Редактировать запись' : 'Новая запись из Telegram / звонка'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Имя клиента</label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm focus:border-[#967334] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Телефон (+992)</label>
              <input
                type="tel"
                required
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums focus:border-[#967334] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Источник</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LocalBooking['source'])}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              >
                <option value="telegram_manual">Telegram (вручную)</option>
                <option value="phone">Звонок</option>
                <option value="walk_in">Визит без записи</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Услуга</label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name.ru} ({s.durationMinutes} мин · {formatPriceTjs(s.price, 'ru')})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Мастер</label>
              <select
                value={masterId}
                onChange={(e) => setMasterId(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              >
                {masters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Статус</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BookingStatus)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {statusLabels[st]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Дата</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Время</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm tabular-nums"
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

          {formError && (
            <p className="text-xs text-[#9E2A2B] bg-[#FDECEC] border border-[#F3C6C6] px-3.5 py-2.5">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap gap-3 justify-end">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 border border-[#E0D5CE] text-sm font-medium text-[#453532] cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-[#453532] text-white text-sm font-medium hover:bg-[#332624] cursor-pointer"
            >
              Сохранить запись
            </button>
          </div>
        </form>
      )}

      {/* Bookings list (responsive card list on mobile, crisp table on desktop) */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E0D5CE] p-12 text-center">
          <p className="text-sm text-[#706460]">Записи не найдены.</p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-4 px-5 py-2.5 bg-[#453532] text-white text-sm font-medium cursor-pointer"
          >
            Создать первую запись
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => {
            const confirmMsg = `Здравствуйте, ${b.clientName}! Подтверждаем вашу запись в MijMary Rose (Rudaki Plaza, Худжанд): ${b.date} в ${b.confirmedTime || b.time}, ${b.serviceName}, мастер ${b.masterName}.`;
            return (
              <article
                key={b.id}
                className="bg-white border border-[#E0D5CE] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#706460] tabular-nums">
                    <span className="font-semibold text-[#453532]">{b.date}</span>
                    <span>{b.confirmedTime || b.time}</span>
                    <span aria-hidden="true">·</span>
                    <span>{b.durationMinutes} мин</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#453532]">{formatPriceTjs(b.servicePrice, 'ru')}</span>
                  </div>
                  <h3 className="text-base font-semibold text-[#453532] truncate">
                    {b.clientName}{' '}
                    <a
                      href={toTelHref(b.clientPhone)}
                      className="text-xs font-normal text-[#706460] underline underline-offset-2 ml-1 tabular-nums"
                    >
                      {b.clientPhone}
                    </a>
                  </h3>
                  <p className="text-xs text-[#5C4E4A]">
                    {b.serviceName} · {b.masterName}
                    {b.notes ? ` · ${b.notes}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label="Статус записи"
                    value={b.status}
                    onChange={(e) => quickUpdateStatus(b.id, e.target.value as BookingStatus)}
                    className="h-9 px-2.5 bg-[#FAF7F4] border border-[#D8CAC2] text-xs font-medium text-[#453532]"
                  >
                    {ALL_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {statusLabels[st]}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => void handleCopySummary(b)}
                    className="h-9 px-2.5 border border-[#E0D5CE] text-xs text-[#453532] hover:bg-[#FAF7F4] inline-flex items-center gap-1 cursor-pointer"
                    title="Скопировать подтверждение"
                  >
                    {copiedId === b.id ? <Check className="h-3.5 w-3.5 text-[#296B3C]" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>

                  <a
                    href={buildTelegramBookingUrl(tgHandle, confirmMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-2.5 border border-[#E0D5CE] text-xs text-[#453532] hover:bg-[#FAF7F4] inline-flex items-center gap-1"
                    title="Открыть в Telegram"
                  >
                    <Send className="h-3.5 w-3.5 text-[#967334]" />
                  </a>

                  <button
                    type="button"
                    onClick={() => openEdit(b)}
                    className="h-9 px-3 border border-[#E0D5CE] text-xs font-medium text-[#453532] hover:bg-[#FAF7F4] cursor-pointer"
                  >
                    Изменить
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(b)}
                    className="h-9 px-2.5 border border-[#E0D5CE] text-[#9E2A2B] hover:bg-[#FDECEC] cursor-pointer"
                    aria-label="Удалить запись"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить запись?"
        message={`Запись клиента ${deleteTarget?.clientName ?? ''} (${deleteTarget?.date ?? ''}) будет удалена из локального браузера.`}
        confirmLabel="Удалить"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            setBookingsList(bookings.filter((b) => b.id !== deleteTarget.id));
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
