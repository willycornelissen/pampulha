import { describe, it, expect, beforeEach } from 'vitest';
import {
  getCuratedLinks,
  saveCuratedLinks,
  resetCuratedLinksToDefault,
} from './linksService';
import { CuratedLink } from '../data/curatedLinks';

describe('linksService', () => {
  beforeEach(() => {
    localStorage.clear();
    resetCuratedLinksToDefault();
  });

  it('retorna os dois links padrão inicialmente', async () => {
    const links = await getCuratedLinks();

    expect(links).toHaveLength(2);
    expect(links[0]?.title).toBe('Bússola Estóica');
    expect(links[0]?.url).toBe('https://bussola-estoica.web.app');
    expect(links[1]?.title).toBe('Diário de Castália');
    expect(links[1]?.url).toBe('https://castalia.web.app');
  });

  it('salva e recupera links customizados derivando displayUrl automaticamente', async () => {
    const customLinks: CuratedLink[] = [
      {
        id: 'link-custom-1',
        title: 'Biblioteca Virtual',
        summary: 'Acervo digital de estudos filosóficos.',
        url: 'https://www.biblioteca.acropolis.org.br/acervo/',
        displayUrl: '',
        category: 'cultura',
        categoryLabel: 'Cultura',
        icon: 'book-open',
      },
    ];

    await saveCuratedLinks(customLinks);
    const loaded = await getCuratedLinks();

    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.title).toBe('Biblioteca Virtual');
    expect(loaded[0]?.displayUrl).toBe('biblioteca.acropolis.org.br/acervo');
    expect(loaded[0]?.categoryLabel).toBe('Cultura');
  });

  it('preserva lista vazia ao excluir todos os links e restaura padrões no reset', async () => {
    await saveCuratedLinks([]);
    const emptyLoaded = await getCuratedLinks();
    expect(emptyLoaded).toEqual([]);

    resetCuratedLinksToDefault();
    const restored = await getCuratedLinks();
    expect(restored).toHaveLength(2);
  });
});
