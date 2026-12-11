import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { AnnualCalendarView } from './AnnualCalendarView';
import { AnnualCalendarMonth } from '../../data/annualCalendar';

const MOCK_MONTHS: AnnualCalendarMonth[] = [
  {
    monthIndex: 0,
    monthName: 'Janeiro',
    events: [
      {
        id: 'evt-jan',
        title: 'Abertura Filosófica Anual',
        dateLabel: '20 de Jan',
        link: 'https://exemplo.org/abertura',
      },
    ],
  },
  {
    monthIndex: 1,
    monthName: 'Fevereiro',
    events: [],
  },
  {
    monthIndex: 10,
    monthName: 'Novembro',
    events: [
      {
        id: 'evt-nov',
        title: 'Dia Mundial da Filosofia',
        dateLabel: '20 de Nov',
        link: 'https://exemplo.org/dia-filosofia',
      },
    ],
  },
];

describe('AnnualCalendarView', () => {
  it('renderiza a lista padrão dos 12 meses sem barra de filtros', () => {
    render(<AnnualCalendarView />);

    expect(screen.getByRole('heading', { level: 2, name: /calendário anual/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /^janeiro$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: /^dezembro$/i })).toBeInTheDocument();

    expect(screen.queryByRole('group', { name: /filtrar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ano anterior/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/mostrar apenas meses com atividades/i)).not.toBeInTheDocument();
  });

  it('exibe os eventos de cada mês com seus respectivos links e estado vazio', () => {
    render(<AnnualCalendarView months={MOCK_MONTHS} />);

    const januaryCard = screen.getByRole('article', { name: /^janeiro$/i });
    expect(within(januaryCard).getByText('20 de Jan')).toBeInTheDocument();
    expect(within(januaryCard).getByText('Abertura Filosófica Anual')).toBeInTheDocument();
    const janLink = within(januaryCard).getByRole('link', {
      name: /acessar link do evento: abertura filosófica anual/i,
    });
    expect(janLink).toHaveAttribute('href', 'https://exemplo.org/abertura');
    expect(janLink).toHaveAttribute('target', '_blank');

    const februaryCard = screen.getByRole('article', { name: /^fevereiro$/i });
    expect(within(februaryCard).getByText(/sem eventos programados para este mês/i)).toBeInTheDocument();

    const novemberCard = screen.getByRole('article', { name: /^novembro$/i });
    expect(within(novemberCard).getByText('Dia Mundial da Filosofia')).toBeInTheDocument();
  });
});
