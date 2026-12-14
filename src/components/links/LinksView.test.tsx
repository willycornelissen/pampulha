import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { LinksView } from './LinksView';

describe('LinksView', () => {
  it('renderiza o título Links e os cards iniciais no formato das notícias', () => {
    render(<LinksView />);

    expect(
      screen.getByRole('heading', { level: 2, name: /^links$/i })
    ).toBeInTheDocument();

    const bussolaCard = screen.getByRole('article', {
      name: /bússola estóica/i,
    });
    expect(within(bussolaCard).getByText('Filosofia')).toBeInTheDocument();
    expect(
      within(bussolaCard).getByText('bussola-estoica.web.app')
    ).toBeInTheDocument();
    const bussolaLink = within(bussolaCard).getByRole('link', {
      name: /acessar link: bússola estóica/i,
    });
    expect(bussolaLink).toHaveAttribute(
      'href',
      'https://bussola-estoica.web.app'
    );
    expect(bussolaLink).toHaveAttribute('target', '_blank');
    expect(bussolaLink).toHaveAttribute('rel', 'noopener noreferrer');

    const castaliaCard = screen.getByRole('article', {
      name: /diário de castália/i,
    });
    expect(within(castaliaCard).getByText('Cultura')).toBeInTheDocument();
    expect(
      within(castaliaCard).getByText('castalia.web.app')
    ).toBeInTheDocument();
    const castaliaLink = within(castaliaCard).getByRole('link', {
      name: /acessar link: diário de castália/i,
    });
    expect(castaliaLink).toHaveAttribute('href', 'https://castalia.web.app');
    expect(castaliaLink).toHaveAttribute('target', '_blank');
    expect(castaliaLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('exibe estado vazio amigável quando não há links cadastrados', () => {
    render(<LinksView links={[]} />);

    expect(
      screen.getByRole('heading', { level: 3, name: /nenhum link cadastrado/i })
    ).toBeInTheDocument();
  });
});
