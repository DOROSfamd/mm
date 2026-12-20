import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAdminCrm } from '@/src/contexts/AdminCrmContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { DICTIONARY } from '@/src/i18n/translations';
import type { LocalBooking } from '@/src/types';
import { formatPriceTjs, getTodayIso, toTelHref } from '@/src/utils/validators';

type ViewMode = 'day' | 'week' | 'month';

function addDays(iso: string, offset: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function AdminCalendarPage() {
  const { bookings } = useAdminCrm();
  const { masters } = useStudioData();
  const statusLabels = DICTIONARY.ru.statusLabels;

  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [anchorDate, setAnchorDate] = useState(getTodayIso());
  const [masterFilter, setMasterFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState<LocalBooking | null>(null);

  const visibleBookings = useMemo(
    () =>
      bookings.filter((b) => (masterFilter === 'all' ? true : b.masterId === masterFilter)),
    [bookings, masterFilter],
  );

  const weekDates = useMemo(() => {
    const start = addDays(anchorDate, -3);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [anchorDate]);

  const monthCells = useMemo(() => {
    const d = new Date(`${anchorDate}T12:00:00`);
    const year = d.getFullYear();
    const month = d.getMonth();
    const first = new Date(year, month, 1);
    const totalDays = new Date(year, month + 1, 0).getDate();
    const padStart = (first.getDay() + 6) % 7;
    const cells: Array<{ iso: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < padStart; i += 1) cells.push({ iso: null, dayNum: null });
    for (let day = 1; day <= totalDays; day += 1) {
      cells.push({
        iso: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        dayNum: day,
      });
    }
    return { cells, title: first.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }) };
  }, [anchorDate]);

  const dayList = useMemo(
    () =>
      visibleBookings
        .filter((b) => b.date === anchorDate)
        .sort((a, b) => (a.confirmedTime || a.time).localeCompare(b.confirmedTime || b.time)),
    [visibleBookings, anchorDate],
  );

  const stepAnchor = (dir: -1 | 1) => {
    if (viewMode === 'day') setAnchorDate(addDays(anchorDate, dir));
    else if (viewMode === 'week') setAnchorDate(addDays(anchorDate, dir * 7));
    else {
      const d = new Date(`${anchorDate}T12:00:00`);
      d.setMonth(d.getMonth() + dir);
      setAnchorDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E0D5CE] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#453532]">Календарь</h1>
          <p className="mt-1 text-xs text-[#706460]">Локальные записи на день, неделю и месяц.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-[#D8CAC2] bg-white">
            {([['day', 'День'], ['week', 'Неделя'], ['month', 'Месяц']] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setViewMode(key)}
                className={`px-3.5 py-2 text-xs font-medium cursor-pointer ${
                  viewMode === key ? 'bg-[#453532] text-white' : 'text-[#453532] hover:bg-[#FAF7F4]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <select
            value={masterFilter}
            onChange={(e) => setMasterFilter(e.target.value)}
            className="h-9 px-3 bg-white border border-[#D8CAC2] text-xs"
          >
            <option value="all">Все мастера</option>
            {masters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="flex items-center justify-between bg-white border border-[#E0D5CE] px-4 py-3">
        <button
          type="button"
          onClick={() => stepAnchor(-1)}
          className="h-9 w-9 inline-flex items-center justify-center border border-[#E0D5CE] hover:bg-[#FAF7F4] cursor-pointer"
          aria-label="Предыдущий период"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="text-center">
          <p className="text-sm font-semibold text-[#453532] capitalize tabular-nums">
            {viewMode === 'month' ? monthCells.title : anchorDate}
          </p>
          <button
            type="button"
            onClick={() => setAnchorDate(getTodayIso())}
            className="text-[11px] text-[#967334] underline cursor-pointer"
          >
            Сегодня
          </button>
        </div>
        <button
          type="button"
          onClick={() => stepAnchor(1)}
          className="h-9 w-9 inline-flex items-center justify-center border border-[#E0D5CE] hover:bg-[#FAF7F4] cursor-pointer"
          aria-label="Следующий период"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          {viewMode === 'day' && (
            <div className="bg-white border border-[#E0D5CE] divide-y divide-[#EAE2DC]">
              {dayList.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#706460]">На {anchorDate} записей нет.</p>
              ) : (
                dayList.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBooking(b)}
                    className="w-full text-left px-5 py-4 hover:bg-[#FAF7F4] flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#453532] tabular-nums">
                        {b.confirmedTime || b.time} · {b.clientName}
                      </p>
                      <p className="text-xs text-[#706460]">
                        {b.serviceName} · {b.masterName}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[#967334] shrink-0">
                      {statusLabels[b.status]}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}

          {viewMode === 'week' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-2">
              {weekDates.map((iso) => {
                const items = visibleBookings
                  .filter((b) => b.date === iso)
                  .sort((a, b) => a.time.localeCompare(b.time));
                const isToday = iso === getTodayIso();
                return (
                  <div
                    key={iso}
                    className={`bg-white border ${isToday ? 'border-[#453532]' : 'border-[#E0D5CE]'} p-2.5 min-h-[140px]`}
                  >
                    <p className={`text-[11px] font-semibold pb-2 mb-2 border-b border-[#EAE2DC] tabular-nums ${isToday ? 'text-[#453532]' : 'text-[#706460]'}`}>
                      {iso.slice(5)}
                    </p>
                    <div className="space-y-1.5">
                      {items.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="w-full text-left p-1.5 bg-[#FAF7F4] border border-[#E0D5CE] hover:border-[#967334] text-[11px] cursor-pointer"
                        >
                          <span className="block font-semibold text-[#453532] tabular-nums">
                            {b.confirmedTime || b.time}
                          </span>
                          <span className="block truncate text-[#5C4E4A]">{b.clientName}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {viewMode === 'month' && (
            <div className="bg-white border border-[#E0D5CE] p-3">
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#706460] pb-2">
                {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {monthCells.cells.map((cell, i) => {
                  if (!cell.iso) return <div key={`empty-${i}`} className="h-14 sm:h-16 bg-[#FAF7F4]/50" />;
                  const count = visibleBookings.filter((b) => b.date === cell.iso).length;
                  const isToday = cell.iso === getTodayIso();
                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => {
                        setAnchorDate(cell.iso!);
                        setViewMode('day');
                      }}
                      className={`h-14 sm:h-16 p-1.5 border text-left flex flex-col justify-between cursor-pointer ${
                        isToday ? 'border-[#453532] bg-[#F7E6E4]/50' : 'border-[#EAE2DC] hover:bg-[#FAF7F4]'
                      }`}
                    >
                      <span className="text-[11px] font-medium tabular-nums text-[#453532]">
                        {cell.dayNum}
                      </span>
                      {count > 0 && (
                        <span className="text-[10px] font-semibold text-[#967334] tabular-nums">
                          {count} зап.
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 bg-white border border-[#E0D5CE] p-5">
          <h2 className="font-display text-2xl font-medium text-[#453532] mb-3">Детали записи</h2>
          {selectedBooking ? (
            <dl className="space-y-2.5 text-sm">
              <div>
                <dt className="text-xs text-[#706460]">Клиент</dt>
                <dd className="font-medium text-[#453532]">{selectedBooking.clientName}</dd>
                <dd>
                  <a href={toTelHref(selectedBooking.clientPhone)} className="text-xs text-[#967334] underline tabular-nums">
                    {selectedBooking.clientPhone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#706460]">Услуга</dt>
                <dd className="font-medium text-[#453532]">
                  {selectedBooking.serviceName} ({formatPriceTjs(selectedBooking.servicePrice, 'ru')})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#706460]">Мастер</dt>
                <dd className="text-[#453532]">{selectedBooking.masterName}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#706460]">Дата и время</dt>
                <dd className="text-[#453532] tabular-nums">
                  {selectedBooking.date} в {selectedBooking.confirmedTime || selectedBooking.time} ({selectedBooking.durationMinutes} мин)
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#706460]">Статус</dt>
                <dd className="font-semibold text-[#453532]">{statusLabels[selectedBooking.status]}</dd>
              </div>
              {selectedBooking.notes && (
                <div>
                  <dt className="text-xs text-[#706460]">Заметка</dt>
                  <dd className="text-xs text-[#5C4E4A]">{selectedBooking.notes}</dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="text-xs text-[#706460]">Выберите запись в календаре, чтобы увидеть детали.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
