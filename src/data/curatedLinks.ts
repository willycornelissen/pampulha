export type CuratedLinkCategory = 'filosofia' | 'cultura' | 'geral';
export type CuratedLinkIcon = 'compass' | 'book-open' | 'link';

export interface CuratedLink {
  id: string;
  title: string;
  summary: string;
  url: string;
  displayUrl: string;
  category: CuratedLinkCategory;
  categoryLabel: string;
  icon?: CuratedLinkIcon;
  imageUrl?: string;
}

export const CURATED_LINKS: CuratedLink[] = [
  {
    id: 'bussola-estoica',
    title: 'Bússola Estóica',
    summary:
      'Reflexões, práticas e orientações inspiradas na filosofia estóica para o dia a dia.',
    url: 'https://bussola-estoica.web.app',
    displayUrl: 'bussola-estoica.web.app',
    category: 'filosofia',
    categoryLabel: 'Filosofia',
    icon: 'compass',
  },
  {
    id: 'diario-de-castalia',
    title: 'Diário de Castália',
    summary:
      'Caderno digital de estudos, leituras e anotações filosóficas e culturais.',
    url: 'https://castalia.web.app',
    displayUrl: 'castalia.web.app',
    category: 'cultura',
    categoryLabel: 'Cultura',
    icon: 'book-open',
  },
];
