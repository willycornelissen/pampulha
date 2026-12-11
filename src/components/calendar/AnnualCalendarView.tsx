import React from 'react';
import { CalendarDays, ExternalLink, Sparkles } from 'lucide-react';
import {
  ANNUAL_CALENDAR_MONTHS,
  AnnualCalendarMonth,
} from '../../data/annualCalendar';

interface AnnualCalendarViewProps {
  months?: AnnualCalendarMonth[];
}

export const AnnualCalendarView: React.FC<AnnualCalendarViewProps> = ({
  months = ANNUAL_CALENDAR_MONTHS,
}) => {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#086357]/10 dark:bg-[#086357]/30 text-[#086357] dark:text-[#5eead4] border border-[#086357]/20 dark:border-[#086357]/50">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          Programação Anual da Sede
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Calendário Anual
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          Confira os principais eventos e marcos previstos ao longo do ano, organizados mês a mês com links de referência.
        </p>
      </div>

      {/* Grade dos Meses */}
      <section
        aria-label="Eventos do Calendário Anual por mês"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {months.map((month) => (
          <article
            key={month.monthIndex}
            aria-labelledby={`annual-month-${month.monthIndex}`}
            className={`flex flex-col rounded-2xl border p-4 transition-all ${
              month.events.length > 0
                ? 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/70 shadow-sm'
                : 'bg-slate-50/70 dark:bg-slate-900/30 border-slate-200/70 dark:border-slate-800/70'
            }`}
          >
            <header className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200/80 dark:border-slate-700/60">
              <h3
                id={`annual-month-${month.monthIndex}`}
                className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
              >
                <CalendarDays className="w-4 h-4 text-[#086357] dark:text-[#5eead4]" aria-hidden="true" />
                <span>{month.monthName}</span>
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  month.events.length > 0
                    ? 'bg-[#086357]/10 text-[#086357] dark:bg-[#086357]/30 dark:text-[#5eead4]'
                    : 'bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {month.events.length}{' '}
                {month.events.length === 1 ? 'evento' : 'eventos'}
              </span>
            </header>

            {month.events.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center my-auto">
                Sem eventos programados para este mês.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {month.events.map((event) => (
                  <li
                    key={event.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60 space-y-1.5"
                  >
                    {event.dateLabel && (
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#086357]/10 dark:bg-[#086357]/30 text-[#086357] dark:text-[#5eead4] text-[11px] font-bold">
                        {event.dateLabel}
                      </span>
                    )}

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {event.title}
                    </h4>

                    {event.link && (
                      <div>
                        <a
                          href={event.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Acessar link do evento: ${event.title}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#086357] dark:text-[#5eead4] hover:underline"
                        >
                          <span>Acessar link</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </section>
    </div>
  );
};
