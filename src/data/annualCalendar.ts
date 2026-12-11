export interface AnnualCalendarEvent {
  id: string;
  title: string;
  dateLabel?: string;
  link?: string;
}

export interface AnnualCalendarMonth {
  monthIndex: number; // 0 = Janeiro .. 11 = Dezembro
  monthName: string;
  events: AnnualCalendarEvent[];
}

export const ANNUAL_CALENDAR_MONTHS: AnnualCalendarMonth[] = [
  {
    monthIndex: 0,
    monthName: 'Janeiro',
    events: [
      {
        id: 'anual-jan-1',
        title: 'Semana de Filosofia de Verão',
        dateLabel: '20 a 24 de Jan',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 1,
    monthName: 'Fevereiro',
    events: [
      {
        id: 'anual-fev-1',
        title: 'Aula Inaugural — Curso de Filosofia à Maneira Clássica',
        dateLabel: '18 de Fev',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 2,
    monthName: 'Março',
    events: [
      {
        id: 'anual-mar-1',
        title: 'Dia Mundial da Poesia — Sarau Filosófico',
        dateLabel: '21 de Mar',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 3,
    monthName: 'Abril',
    events: [
      {
        id: 'anual-abr-1',
        title: 'Encontro de Voluntariado e Cidadania',
        dateLabel: '12 de Abr',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 4,
    monthName: 'Maio',
    events: [
      {
        id: 'anual-mai-1',
        title: 'Simpósio: Sabedoria do Oriente e Ocidente',
        dateLabel: '16 de Mai',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 5,
    monthName: 'Junho',
    events: [
      {
        id: 'anual-jun-1',
        title: 'Semana do Meio Ambiente na Orla da Pampulha',
        dateLabel: '07 de Jun',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 6,
    monthName: 'Julho',
    events: [
      {
        id: 'anual-jul-1',
        title: 'Jornada de Filosofia e Arte Clássica',
        dateLabel: '19 de Jul',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 7,
    monthName: 'Agosto',
    events: [
      {
        id: 'anual-ago-1',
        title: 'Abertura de Novas Turmas — 2º Semestre',
        dateLabel: '14 de Ago',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 8,
    monthName: 'Setembro',
    events: [
      {
        id: 'anual-set-1',
        title: 'Primavera Cultural na Pampulha',
        dateLabel: '20 de Set',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 9,
    monthName: 'Outubro',
    events: [
      {
        id: 'anual-out-1',
        title: 'Ciclo de Palestras: Estoicismo no Cotidiano',
        dateLabel: '15 de Out',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 10,
    monthName: 'Novembro',
    events: [
      {
        id: 'anual-nov-1',
        title: 'Dia Mundial da Filosofia — Programação Especial',
        dateLabel: '20 de Nov',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
  {
    monthIndex: 11,
    monthName: 'Dezembro',
    events: [
      {
        id: 'anual-dez-1',
        title: 'Confraternização Anual e Retrospectiva da Sede',
        dateLabel: '12 de Dez',
        link: 'https://www.acropolis.org.br/',
      },
    ],
  },
];
