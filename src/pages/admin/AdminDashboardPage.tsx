import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, ExternalLink, MessageSquareText, Scissors, UserPlus, Users } from 'lucide-react';
import { useAdminCrm } from '@/src/contexts/AdminCrmContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import { DICTIONARY } from '@/src/i18n/translations';
import { formatPriceTjs, getTodayIso, sanitizeTelegramHandle } from '@/src/utils/validators';

export function AdminDashboardPage() {
  const { bookings, clients, lastBackupAt } = useAdminCrm();
  const { services, masters, settings, isUsingDemoData } = useStudioData();
  const today = getTodayIso();
  const tgHandle = sanitizeTelegramHandle(settings.telegramHandle);
  const statusLabels = DICTIONARY.ru.statusLabels;

  const stats = useMemo(() => {
    const todayBookings = bookings.filter((b) => b.date === today);
    const byStatus = {
      new: bookings.filter((b) => b.status === 'new').length,
      waiting: bookings.filter((b) => b.status === 'waiting' || b.status === 'contacted').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      completed: bookings.filter((b) => b.status === 'completed').length,
      cancelled: bookings.filter((b) => b.status === 'cancelled' || b.status === 'no_show').length,
    };
    return {
      todayCount: todayBookings.length,
      todayBookings: [...todayBookings].sort((a, b) => (a.confirmedTime || a.time).localeCompare(b.confirmedTime || b.time)),
      ...byStatus,
      activeMasters: masters.filter((m) => m.isActive).length,
      activeServices: services.filter((s) => s.isPublished).length,
    };
  }, [bookings, masters, services, today]);

  const weeklyChart = useMemo(() => {
    const days: Array<{ iso: string; label: string; count: number }> = [];
    const weekdayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    for (let offset = -3; offset <= 3; offset += 1) {
      const d = new Date();
      d.setDate(d.getDate() + offset);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push({
        iso,
        label: weekdayNames[d.getDay()],
        count: bookings.filter((b) => b.date === iso && b.status !== 'cancelled').length,
      });
    }
    const maxCount = Math.max(1, ...days.map((d) => d.count));
    return { days, maxCount };
  }, [bookings]);

  const upcomingBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.date >= today && b.status !== 'cancelled' && b.status !== 'completed')
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
        .slice(0, 6),
    [bookings, today],
  );

  const recentClients = useMemo(
    () => [...clients].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5),
    [clients],
  );

  return (
    <div className="space-y-7">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E0D5CE] pb-5">
        <div>
          <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#967334]">
            MijMary Control Center
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[#453532]">
            Операционная сводка
          </h1>
          <p className="mt-1 text-xs text-[#706460]">
            Сегодня: <span className="tabular-nums font-medium">{today}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            Записи и клиенты хранятся локально в этом браузере.
            {isUsingDemoData && ' · Каталог сайта пока на демо-данных.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#453532] text-white text-xs sm:text-sm font-medium hover:bg-[#332624]"
          >
            <CalendarPlus className="h-4 w-4 text-[#D6B170]" />
            Новая запись
          </Link>
          <a
            href={`https://t.me/${tgHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#D8CAC2] bg-white text-[#453532] text-xs sm:text-sm font-medium hover:bg-[#FAF7F4]"
          >
            Telegram @{tgHandle}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {/* Honest operational KPI strip — 100% computed from actual records */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {[
          { label: 'На сегодня', value: stats.todayCount },
          { label: 'Новые заявки', value: stats.new },
          { label: 'В ожидании', value: stats.waiting },
          { label: 'Подтверждено', value: stats.confirmed },
          { label: 'Завершено', value: stats.completed },
          { label: 'Отмены / неявки', value: stats.cancelled },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#E0D5CE] p-4">
            <p className="text-xs text-[#706460]">{kpi.label}</p>
            <p className="mt-1.5 font-display text-3xl font-semibold text-[#453532] tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Link
          to="/admin/clients"
          className="flex items-center gap-2.5 bg-white border border-[#E0D5CE] px-4 py-3 text-sm font-medium text-[#453532] hover:bg-[#FAF7F4]"
        >
          <UserPlus className="h-4 w-4 text-[#967334]" />
          Добавить клиента
        </Link>
        <Link
          to="/admin/services"
          className="flex items-center gap-2.5 bg-white border border-[#E0D5CE] px-4 py-3 text-sm font-medium text-[#453532] hover:bg-[#FAF7F4]"
        >
          <Scissors className="h-4 w-4 text-[#967334]" />
          Услуги ({stats.activeServices})
        </Link>
        <Link
          to="/admin/masters"
          className="flex items-center gap-2.5 bg-white border border-[#E0D5CE] px-4 py-3 text-sm font-medium text-[#453532] hover:bg-[#FAF7F4]"
        >
          <Users className="h-4 w-4 text-[#967334]" />
          Мастера ({stats.activeMasters})
        </Link>
        <Link
          to="/admin/quick-replies"
          className="flex items-center gap-2.5 bg-white border border-[#E0D5CE] px-4 py-3 text-sm font-medium text-[#453532] hover:bg-[#FAF7F4]"
        >
          <MessageSquareText className="h-4 w-4 text-[#967334]" />
          Быстрые ответы
        </Link>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's schedule */}
        <section className="lg:col-span-7 bg-white border border-[#E0D5CE] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-medium text-[#453532]">Расписание на сегодня</h2>
            <Link to="/admin/calendar" className="text-xs font-medium text-[#967334] underline underline-offset-4">
              Открыть календарь
            </Link>
          </div>
          {stats.todayBookings.length === 0 ? (
            <div className="py-10 text-center border border-dashed border-[#E0D5CE] px-4">
              <p className="text-sm text-[#706460]">На сегодня записей пока нет.</p>
              <Link
                to="/admin/bookings"
                className="inline-block mt-3 text-xs font-semibold text-[#453532] underline underline-offset-4"
              >
                Добавить запись вручную
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#EAE2DC]">
              {stats.todayBookings.map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-semibold text-[#453532] tabular-nums w-12 shrink-0">
                      {b.confirmedTime || b.time}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-[#453532] truncate">{b.clientName}</p>
                      <p className="text-xs text-[#706460] truncate">
                        {b.serviceName} · {b.masterName || 'Любой мастер'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-medium text-[#453532]">{statusLabels[b.status]}</p>
                    <p className="text-[11px] text-[#706460] tabular-nums">{formatPriceTjs(b.servicePrice, 'ru')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Weekly bookings chart (real local bookings only) */}
        <section className="lg:col-span-5 bg-white border border-[#E0D5CE] p-5 sm:p-6">
          <h2 className="font-display text-2xl font-medium text-[#453532] mb-1">Записи за неделю</h2>
          <p className="text-xs text-[#706460] mb-6">По данным локального журнала (без вымышленных чисел).</p>
          <div className="h-44 flex items-end justify-between gap-2 pt-4 border-b border-[#EAE2DC]">
            {weeklyChart.days.map((day) => {
              const heightPct = Math.round((day.count / weeklyChart.maxCount) * 100);
              const isToday = day.iso === today;
              return (
                <div key={day.iso} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[11px] text-[#706460] tabular-nums">{day.count}</span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end">
                    <div
                      className={`w-full transition-all ${
                        isToday ? 'bg-[#453532]' : day.count > 0 ? 'bg-[#E2A1A8]' : 'bg-[#EFE9E4]'
                      }`}
                      style={{ height: day.count > 0 ? `${Math.max(12, heightPct)}%` : '4px' }}
                    />
                  </div>
                  <span className={`text-[11px] pb-2 ${isToday ? 'font-semibold text-[#453532]' : 'text-[#706460]'}`}>
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-[#706460]">
            Последняя резервная копия CRM:{' '}
            <span className="font-medium text-[#453532] tabular-nums">
              {lastBackupAt ? new Date(lastBackupAt).toLocaleString('ru-RU') : 'ещё не создавалась'}
            </span>
          </p>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-[#E0D5CE] p-5 sm:p-6">
          <h2 className="font-display text-2xl font-medium text-[#453532] mb-4">Ближайшие записи</h2>
          {upcomingBookings.length === 0 ? (
            <p className="text-sm text-[#706460] py-4">Предстоящих записей нет.</p>
          ) : (
            <div className="divide-y divide-[#EAE2DC]">
              {upcomingBookings.map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[#453532] truncate">
                      {b.clientName} <span className="text-[#706460] font-normal">· {b.serviceName}</span>
                    </p>
                    <p className="text-xs text-[#706460] tabular-nums">
                      {b.date} в {b.confirmedTime || b.time} · {b.masterName || 'Любой мастер'}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#453532] shrink-0">{statusLabels[b.status]}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-[#E0D5CE] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-medium text-[#453532]">Недавние клиенты</h2>
            <Link to="/admin/clients" className="text-xs font-medium text-[#967334] underline underline-offset-4">
              CRM
            </Link>
          </div>
          {recentClients.length === 0 ? (
            <p className="text-sm text-[#706460] py-4">Локальная база клиентов пока пуста.</p>
          ) : (
            <div className="divide-y divide-[#EAE2DC]">
              {recentClients.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[#453532] truncate">{c.fullName}</p>
                    <p className="text-xs text-[#706460] tabular-nums">{c.phone}</p>
                  </div>
                  <span className="text-xs text-[#706460] tabular-nums shrink-0">
                    Визитов: {c.totalVisits}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
