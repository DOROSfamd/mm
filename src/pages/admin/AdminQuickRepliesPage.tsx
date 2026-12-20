import { useMemo, useState } from 'react';
import { Check, Copy, Plus, Send, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/src/components/common/ConfirmDialog';
import { useAdminCrm } from '@/src/contexts/AdminCrmContext';
import { useStudioData } from '@/src/contexts/StudioDataContext';
import type { QuickReplyCategory, QuickReplyTemplate } from '@/src/types';
import {
  buildTelegramBookingUrl,
  generateSafeId,
  interpolateTemplate,
  sanitizeTelegramHandle,
} from '@/src/utils/validators';

const CAT_LABELS: Record<QuickReplyCategory, string> = {
  greeting: 'Приветствие',
  clarification: 'Уточнение',
  scheduling: 'Расписание',
  confirmation: 'Подтверждение',
  follow_up: 'После визита',
};

export function AdminQuickRepliesPage() {
  const { quickReplies, setQuickRepliesList } = useAdminCrm();
  const { settings } = useStudioData();
  const tgHandle = sanitizeTelegramHandle(settings.telegramHandle);

  const [vars, setVars] = useState({
    client_name: 'Мадина',
    service: 'Укладка и стайлинг',
    master: 'Мадина Рахимова',
    date: '2026-12-22',
    time: '14:00',
    price: '220 TJS',
    salon_name: 'MijMary Rose Beauty Studio',
  });

  const [filterCat, setFilterCat] = useState<'all' | QuickReplyCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<QuickReplyCategory>('greeting');
  const [body, setBody] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<QuickReplyTemplate | null>(null);

  const filtered = useMemo(
    () =>
      quickReplies.filter((qr) => (filterCat === 'all' ? true : qr.category === filterCat)),
    [quickReplies, filterCat],
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const nowIso = new Date().toISOString();
    const record: QuickReplyTemplate = {
      id: editingId || generateSafeId('qr'),
      title: title.trim(),
      category,
      body: body.trim(),
      updatedAt: nowIso,
    };
    const next = editingId
      ? quickReplies.map((q) => (q.id === editingId ? record : q))
      : [record, ...quickReplies];
    if (setQuickRepliesList(next)) setFormOpen(false);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E0D5CE] pb-5">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#453532]">
            Быстрые ответы для Telegram
          </h1>
          <p className="mt-1 text-xs text-[#706460]">
            Шаблоны хранятся локально. Скопируйте текст или откройте Telegram — сообщение не отправляется автоматически.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setTitle('');
            setCategory('greeting');
            setBody('');
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#453532] text-white text-sm font-medium cursor-pointer"
        >
          <Plus className="h-4 w-4 text-[#D6B170]" />
          Новый шаблон
        </button>
      </header>

      {/* Variable filler */}
      <section className="bg-white border border-[#E0D5CE] p-5 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#706460]">
          Подстановка переменных
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {(Object.keys(vars) as Array<keyof typeof vars>).map((key) => (
            <div key={key}>
              <label className="block text-[10px] font-medium text-[#706460] mb-1">{`{${key}}`}</label>
              <input
                type="text"
                value={vars[key]}
                onChange={(e) => setVars((prev) => ({ ...prev, [key]: e.target.value }))}
                className="w-full h-9 px-2.5 bg-[#FAF7F4] border border-[#E0D5CE] text-xs"
              />
            </div>
          ))}
        </div>
      </section>

      {formOpen && (
        <form onSubmit={handleSave} className="bg-white border border-[#D8CAC2] p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Название шаблона"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as QuickReplyCategory)}
              className="h-10 px-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
            >
              {(Object.keys(CAT_LABELS) as QuickReplyCategory[]).map((k) => (
                <option key={k} value={k}>
                  {CAT_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={4}
            required
            placeholder="Текст шаблона. Доступные переменные: {client_name}, {service}, {master}, {date}, {time}, {price}, {salon_name}"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full p-3 bg-[#FAF7F4] border border-[#D8CAC2] text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 border border-[#E0D5CE] text-sm cursor-pointer">
              Отмена
            </button>
            <button type="submit" className="px-5 py-2 bg-[#453532] text-white text-sm font-medium cursor-pointer">
              Сохранить
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterCat('all')}
          className={`px-3.5 py-2 text-xs font-medium border cursor-pointer ${filterCat === 'all' ? 'bg-[#453532] text-white border-[#453532]' : 'bg-white border-[#E0D5CE]'}`}
        >
          Все
        </button>
        {(Object.keys(CAT_LABELS) as QuickReplyCategory[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilterCat(k)}
            className={`px-3.5 py-2 text-xs font-medium border cursor-pointer ${filterCat === k ? 'bg-[#453532] text-white border-[#453532]' : 'bg-white border-[#E0D5CE]'}`}
          >
            {CAT_LABELS[k]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((tpl) => {
          const preview = interpolateTemplate(tpl.body, vars);
          return (
            <article key={tpl.id} className="bg-white border border-[#E0D5CE] p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[#967334] font-medium">{CAT_LABELS[tpl.category]}</p>
                  <h3 className="font-display text-2xl font-medium text-[#453532]">{tpl.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(tpl)}
                  className="h-8 w-8 inline-flex items-center justify-center border border-[#E0D5CE] text-[#9E2A2B] hover:bg-[#FDECEC] cursor-pointer"
                  aria-label="Удалить шаблон"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#453532] bg-[#FAF7F4] border border-[#EAE2DC] p-3 flex-1">
                {preview}
              </pre>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopy(tpl.id, preview)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#453532] text-white text-xs font-medium cursor-pointer"
                >
                  {copiedId === tpl.id ? <Check className="h-3.5 w-3.5 text-[#ADF3B8]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedId === tpl.id ? 'Скопировано' : 'Скопировать'}
                </button>
                <a
                  href={buildTelegramBookingUrl(tgHandle, preview)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#D8CAC2] text-xs font-medium text-[#453532] hover:bg-[#FAF7F4]"
                >
                  <Send className="h-3.5 w-3.5 text-[#967334]" />
                  Открыть Telegram
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(tpl.id);
                    setTitle(tpl.title);
                    setCategory(tpl.category);
                    setBody(tpl.body);
                    setFormOpen(true);
                  }}
                  className="px-3.5 py-2 border border-[#E0D5CE] text-xs font-medium cursor-pointer"
                >
                  Изменить
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Удалить шаблон?"
        message={`Шаблон «${deleteTarget?.title ?? ''}» будет удалён из локального списка.`}
        confirmLabel="Удалить"
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) setQuickRepliesList(quickReplies.filter((q) => q.id !== deleteTarget.id));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
