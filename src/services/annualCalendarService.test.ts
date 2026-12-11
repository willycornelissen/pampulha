import { describe, it, expect, beforeEach } from 'vitest';
import {
  getAnnualCalendar,
  saveAnnualCalendar,
  resetAnnualCalendarToDefault,
} from './annualCalendarService';
import { ANNUAL_CALENDAR_MONTHS } from '../data/annualCalendar';

describe('annualCalendarService', () => {
  beforeEach(() => {
    localStorage.clear();
    resetAnnualCalendarToDefault();
  });

  it('retorna os 12 meses padrão quando não há alteração salva', async () => {
    const months = await getAnnualCalendar();
    expect(months).toHaveLength(12);
    expect(months[0]?.monthName).toBe('Janeiro');
    expect(months[11]?.monthName).toBe('Dezembro');
    expect(months[10]?.events[0]?.title).toBe(
      ANNUAL_CALENDAR_MONTHS[10]?.events[0]?.title
    );
  });

  it('salva e recupera eventos e links editados por mês no localStorage', async () => {
    const months = await getAnnualCalendar();
    const updated = months.map((m) =>
      m.monthIndex === 2
        ? {
            ...m,
            events: [
              {
                id: 'anual-mar-custom',
                title: 'Sarau Especial de Março',
                dateLabel: '22 de Mar',
                link: 'https://exemplo.org/sarau-marco',
              },
            ],
          }
        : m
    );

    await saveAnnualCalendar(updated);
    const loaded = await getAnnualCalendar();

    expect(loaded[2]?.events).toHaveLength(1);
    expect(loaded[2]?.events[0]?.title).toBe('Sarau Especial de Março');
    expect(loaded[2]?.events[0]?.link).toBe('https://exemplo.org/sarau-marco');
  });
});
