import React, { useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Edit2,
  ExternalLink,
  Link2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  AnnualCalendarEvent,
  AnnualCalendarMonth,
} from '../../data/annualCalendar';
import { isFirestorePermissionError } from '../../services/presentationService';

interface AnnualCalendarAdminTabProps {
  months: AnnualCalendarMonth[];
  onSaveMonths: (months: AnnualCalendarMonth[]) => Promise<void>;
}

interface EditingState {
  monthIndex: number;
  monthName: string;
  event: AnnualCalendarEvent | null;
}

export const AnnualCalendarAdminTab: React.FC<AnnualCalendarAdminTabProps> = ({
  months,
  onSaveMonths,
}) => {
  const [editing, setEditing] = useState<EditingState | null>(null);
  const [title, setTitle] = useState('');
  const [dateLabel, setDateLabel] = useState('');
  const [link, setLink] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    isPermission?: boolean;
  } | null>(null);

  const openCreateModal = (month: AnnualCalendarMonth) => {
    setEditing({
      monthIndex: month.monthIndex,
      monthName: month.monthName,
      event: null,
    });
    setTitle('');
    setDateLabel('');
    setLink('');
    setFormError(null);
  };

  const openEditModal = (
    month: AnnualCalendarMonth,
    event: AnnualCalendarEvent
  ) => {
    setEditing({
      monthIndex: month.monthIndex,
      monthName: month.monthName,
      event,
    });
    setTitle(event.title);
    setDateLabel(event.dateLabel || '');
    setLink(event.link || '');
    setFormError(null);
  };

  const closeModal = () => {
    if (saving) return;
    setEditing(null);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setFormError(null);

    const trimmedTitle = title.trim();
    const trimmedDateLabel = dateLabel.trim();
    const trimmedLink = link.trim();

    if (!trimmedTitle) {
      setFormError('Informe o título do evento.');
      return;
    }

    if (trimmedLink && !/^https?:\/\//i.test(trimmedLink)) {
      setFormError('O link deve começar com http:// ou https://.');
      return;
    }

    const updatedEvent: AnnualCalendarEvent = {
      id:
        editing.event?.id ||
        `anual-${editing.monthIndex}-${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 6)}`,
      title: trimmedTitle,
      ...(trimmedDateLabel ? { dateLabel: trimmedDateLabel } : {}),
      ...(trimmedLink ? { link: trimmedLink } : {}),
    };

    const nextMonths = months.map((month) => {
      if (month.monthIndex !== editing.monthIndex) return month;
      const exists = editing.event !== null;
      const nextEvents = exists
        ? month.events.map((evt) =>
            evt.id === editing.event!.id ? updatedEvent : evt
          )
        : [...month.events, updatedEvent];
      return { ...month, events: nextEvents };
    });

    setSaving(true);
    setFeedback(null);
    try {
      await onSaveMonths(nextMonths);
      setFeedback({
        type: 'success',
        message: `Calendário de ${editing.monthName} atualizado com sucesso.`,
      });
      setEditing(null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao salvar calendário anual.';
      if (isFirestorePermissionError(err)) {
        setFeedback({ type: 'error', message: msg, isPermission: true });
      }
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (
    month: AnnualCalendarMonth,
    event: AnnualCalendarEvent
  ) => {
    if (
      !window.confirm(
        `Tem certeza que deseja excluir "${event.title}" de ${month.monthName}?`
      )
    ) {
      return;
    }

    const nextMonths = months.map((m) =>
      m.monthIndex === month.monthIndex
        ? { ...m, events: m.events.filter((evt) => evt.id !== event.id) }
        : m
    );

    setFeedback(null);
    try {
      await onSaveMonths(nextMonths);
      setFeedback({
        type: 'success',
        message: `Evento removido de ${month.monthName}.`,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao excluir evento anual.';
      setFeedback({
        type: 'error',
        message: msg,
        isPermission: isFirestorePermissionError(err),
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#086357] dark:text-[#5eead4]" aria-hidden="true" />
            <span>Links e Eventos do Calendário Anual</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Edite os eventos e os links exibidos em cada mês na aba pública &ldquo;Calendário Anual&rdquo;.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-xl border text-xs space-y-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </div>

          {feedback.isPermission && (
            <div className="pt-1 space-y-1.5 text-[11px] text-rose-900 dark:text-rose-200/90">
              <p>
                Adicione esta regra em{' '}
                <strong>Firebase Console &rarr; Firestore Database &rarr; Regras</strong>{' '}
                (ou publique o arquivo <code>firestore.rules</code>):
              </p>
              <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-100 overflow-x-auto font-mono text-[10px] leading-relaxed">
{`match /annual_calendar/{docId} {
  allow read: if true;
  allow write: if request.auth != null;
}`}
              </pre>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {months.map((month) => (
          <article
            key={month.monthIndex}
            aria-labelledby={`admin-annual-month-${month.monthIndex}`}
            className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-4 shadow-sm space-y-3"
          >
            <header className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
              <h4
                id={`admin-annual-month-${month.monthIndex}`}
                className="text-sm font-bold text-slate-900 dark:text-white"
              >
                {month.monthName}
              </h4>
              <button
                type="button"
                onClick={() => openCreateModal(month)}
                aria-label={`Adicionar evento em ${month.monthName}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#086357] hover:bg-[#009485] text-white transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Adicionar</span>
              </button>
            </header>

            {month.events.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center my-auto">
                Nenhum evento configurado para {month.monthName}.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {month.events.map((evt) => (
                  <li
                    key={evt.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        {evt.dateLabel && (
                          <span className="inline-block px-2 py-0.5 rounded bg-[#086357]/10 dark:bg-[#086357]/30 text-[#086357] dark:text-[#5eead4] text-[10px] font-bold">
                            {evt.dateLabel}
                          </span>
                        )}
                        <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug break-words">
                          {evt.title}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(month, evt)}
                          aria-label={`Editar evento anual: ${evt.title}`}
                          className="p-1 rounded-lg text-slate-400 hover:text-[#086357] dark:hover:text-[#5eead4] hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(month, evt)}
                          aria-label={`Excluir evento anual: ${evt.title}`}
                          className="p-1 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {evt.link ? (
                      <a
                        href={evt.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#086357] dark:text-[#5eead4] hover:underline break-all"
                      >
                        <Link2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="line-clamp-1">{evt.link}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic">Sem link informado</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      {/* Modal de Criação / Edição de Evento Anual */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="annual-event-modal-title"
        >
          <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2
                id="annual-event-modal-title"
                className="text-lg font-bold text-slate-900 dark:text-white"
              >
                {editing.event
                  ? `Editar Evento — ${editing.monthName}`
                  : `Novo Evento — ${editing.monthName}`}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Fechar formulário do calendário anual"
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-400 dark:hover:text-white transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="annual-evt-title"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300 block"
                >
                  Título do Evento *
                </label>
                <input
                  id="annual-evt-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex.: Dia Mundial da Filosofia"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#086357]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="annual-evt-date"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300 block"
                >
                  Data / Período
                </label>
                <input
                  id="annual-evt-date"
                  type="text"
                  value={dateLabel}
                  onChange={(e) => setDateLabel(e.target.value)}
                  placeholder="Ex.: 20 de Nov ou 10 a 14 de Mai"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#086357]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="annual-evt-link"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300 block"
                >
                  Link (URL)
                </label>
                <input
                  id="annual-evt-link"
                  type="url"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#086357]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#086357] hover:bg-[#009485] disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-[#086357]/20 transition-all"
                >
                  {saving ? 'Salvando...' : 'Salvar Evento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
