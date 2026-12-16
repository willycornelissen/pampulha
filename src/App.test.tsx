import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { resetEventsToDefault } from './services/eventsService';
import { resetNewsToDefault } from './services/newsService';
import { resetPresentationToDefault } from './services/presentationService';
import { resetAnnualCalendarToDefault } from './services/annualCalendarService';
import { resetCuratedLinksToDefault } from './services/linksService';
import { logoutUser } from './services/authService';

describe('App Principal - Pampulha', () => {
  beforeEach(async () => {
    window.history.replaceState(null, '', '/');
    localStorage.clear();
    resetEventsToDefault();
    resetNewsToDefault();
    resetPresentationToDefault();
    resetAnnualCalendarToDefault();
    resetCuratedLinksToDefault();
    await logoutUser();
  });

  it('renderiza o cabeçalho e exibe a seção Acontece na Semana por padrão', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /nova acrópole pampulha/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /diário da pampulha/i })).toBeInTheDocument();
    expect(screen.queryByAltText(/logotipo nova acrópole/i)).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /acontece na semana/i })).toBeInTheDocument();
      expect(screen.getByText(/como desenvolver a força interior/i)).toBeInTheDocument();
    });
  });

  it('permite navegar para a aba de Notícias do Mês e exibe os artigos', async () => {
    const user = userEvent.setup();
    render(<App />);

    const newsTab = screen.getByRole('button', { name: /notícias do mês/i });
    await user.click(newsTab);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /notícias do mês/i })).toBeInTheDocument();
      expect(screen.getByText(/abre novas turmas de filosofia prática/i)).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2, name: /filosofia para viver/i })).toBeInTheDocument();
    });
  });

  it('permite abrir o modal de login do Admin e autenticar com sucesso', async () => {
    const user = userEvent.setup();
    render(<App />);

    const adminBtn = screen.getByRole('button', { name: /admin/i });
    await user.click(adminBtn);

    expect(screen.getByRole('heading', { level: 2, name: /acesso administrativo/i })).toBeInTheDocument();

    const emailInput = screen.getByLabelText(/e-mail/i);
    const passwordInput = screen.getByLabelText(/senha/i);
    const loginBtn = screen.getByRole('button', { name: /entrar no painel/i });

    await user.type(emailInput, 'admin@pampulha.org');
    await user.type(passwordInput, 'admin123');
    await user.click(loginBtn);

    await waitFor(() => {
      expect(screen.getByText(/painel de gestão pampulha/i)).toBeInTheDocument();
    });
  });

  it('permite alternar entre os modos claro e escuro através da chave na tela principal', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Por padrão, inicia no modo escuro (aria-checked="true")
    const themeSwitch = screen.getByRole('switch', { name: /modo escuro/i });
    expect(themeSwitch).toBeInTheDocument();
    expect(themeSwitch).toHaveAttribute('aria-checked', 'true');
    expect(themeSwitch).toHaveAttribute('title', 'Alternar para modo claro');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Clica na chave para mudar para o modo claro
    await user.click(themeSwitch);

    expect(themeSwitch).toHaveAttribute('aria-checked', 'false');
    expect(themeSwitch).toHaveAttribute('title', 'Alternar para modo escuro');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('pampulha_theme')).toBe('light');

    // Clica novamente para voltar ao modo escuro
    await user.click(themeSwitch);

    expect(themeSwitch).toHaveAttribute('aria-checked', 'true');
    expect(themeSwitch).toHaveAttribute('title', 'Alternar para modo claro');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('pampulha_theme')).toBe('dark');
  });

  it('permite alternar entre Acontece na Semana e Notícias do Mês através da navegação principal', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /diário da pampulha/i })).toBeInTheDocument();

    const newsNavBtn = screen.getByRole('button', { name: /notícias do mês/i });
    await user.click(newsNavBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /notícias do mês/i })).toBeInTheDocument();
    });

    const calendarNavBtn = screen.getByRole('button', { name: /acontece na semana/i });
    await user.click(calendarNavBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /acontece na semana/i })).toBeInTheDocument();
    });
  });

  it('exibe os botões do cabeçalho na ordem esperada e abre o Calendário Anual', async () => {
    const user = userEvent.setup();
    render(<App />);

    const mainNav = screen.getByRole('navigation', { name: /navegação principal/i });
    await waitFor(() => {
      expect(within(mainNav).getByRole('button', { name: /^links$/i })).toBeInTheDocument();
    });

    expect(within(mainNav).queryByRole('button', { name: /aula de apresentação/i })).not.toBeInTheDocument();

    const navButtons = within(mainNav).getAllByRole('button');
    expect(navButtons.map((btn) => btn.textContent?.trim())).toEqual([
      expect.stringMatching(/acontece na semana/i),
      expect.stringMatching(/notícias do mês/i),
      expect.stringMatching(/calendário anual/i),
      expect.stringMatching(/^links$/i),
    ]);

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('button', { name: /admin/i })).toBeInTheDocument();

    const annualBtn = within(mainNav).getByRole('button', { name: /calendário anual/i });
    await user.click(annualBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /calendário anual/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: /^novembro$/i })).toBeInTheDocument();
      expect(screen.getByText(/dia mundial da filosofia/i)).toBeInTheDocument();
      expect(screen.queryByText(/como desenvolver a força interior/i)).not.toBeInTheDocument();
      expect(screen.queryByRole('group', { name: /filtrar/i })).not.toBeInTheDocument();
    });
  });

  it('permite navegar para a aba Links e exibe os cards Bússola Estóica e Diário de Castália', async () => {
    const user = userEvent.setup();
    render(<App />);

    const mainNav = screen.getByRole('navigation', { name: /navegação principal/i });
    const linksBtn = within(mainNav).getByRole('button', { name: /^links$/i });
    await user.click(linksBtn);

    await waitFor(() => {
      expect(linksBtn).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('heading', { level: 2, name: /^links$/i })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: /diário da pampulha/i })).toBeInTheDocument();
    });

    const bussolaLink = screen.getByRole('link', { name: /acessar link: bússola estóica/i });
    expect(bussolaLink).toHaveAttribute('href', 'https://bussola-estoica.web.app');

    const castaliaLink = screen.getByRole('link', { name: /acessar link: diário de castália/i });
    expect(castaliaLink).toHaveAttribute('href', 'https://castalia.web.app');
  });

  it('destaca a Aula de Apresentação na capa, abre a landing page e exibe link externo de inscrição', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /filosofia para viver/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /clique para saber mais/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 3, name: /por que estudar filosofia para viver/i })).toBeInTheDocument();
    });

    expect(window.location.pathname).toBe('/novaturma');
    expect(screen.queryByLabelText(/nome completo/i)).not.toBeInTheDocument();

    const registerLink = screen.getByRole('link', { name: /fazer inscrição/i });
    expect(registerLink).toHaveAttribute(
      'href',
      'https://nova-acropole.org.br/agenda/centralbh/curso-filosofia-para-viver-1323/'
    );
    expect(registerLink).toHaveAttribute('target', '_blank');

    await user.click(screen.getByRole('button', { name: /voltar ao diário/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /acontece na semana/i })).toBeInTheDocument();
    });
    expect(window.location.pathname).toBe('/');
  });

  it('abre diretamente a página da Aula de Apresentação ao acessar /novaturma e desativa /apresentacao', async () => {
    window.history.replaceState(null, '', '/novaturma');
    const { unmount } = render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 3, name: /por que estudar filosofia para viver/i })).toBeInTheDocument();
    });

    unmount();
    window.history.replaceState(null, '', '/apresentacao');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /acontece na semana/i })).toBeInTheDocument();
    });
    expect(
      screen.queryByRole('heading', { level: 3, name: /por que estudar filosofia para viver/i })
    ).not.toBeInTheDocument();
  });

  it('abre diretamente a página de Programação Musical ao acessar /musica e permite voltar ao Diário', async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/musica');
    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 2, name: /a beleza da forma musical/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { level: 3, name: /apreciação musical/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { level: 3, name: /imersão musical/i })
      ).toBeInTheDocument();
    });

    expect(
      screen.getByAltText(/cartaz de divulgação do evento apreciação musical/i)
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(/cartaz de divulgação do evento imersão musical/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /voltar ao diário$/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 2, name: /acontece na semana/i })
      ).toBeInTheDocument();
    });
    expect(window.location.pathname).toBe('/');
  });

  it('oculta o banner de destaque sazonal quando desativado no Admin mantendo o botão Links no cabeçalho', async () => {
    const user = userEvent.setup();
    render(<App />);

    const mainNav = screen.getByRole('navigation', { name: /navegação principal/i });
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /filosofia para viver/i })).toBeInTheDocument();
      expect(within(mainNav).getByRole('button', { name: /^links$/i })).toBeInTheDocument();
      expect(within(mainNav).queryByRole('button', { name: /aula de apresentação/i })).not.toBeInTheDocument();
    });

    // Entrar no Admin
    await user.click(screen.getByRole('button', { name: /admin/i }));
    await user.type(screen.getByLabelText(/e-mail/i), 'admin@pampulha.org');
    await user.type(screen.getByLabelText(/senha/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /entrar no painel/i }));

    await waitFor(() => {
      expect(screen.getByText(/painel de gestão pampulha/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /destaque sazonal/i }));
    const toggle = screen.getByRole('switch', { name: /exibir destaque na tela principal/i });
    await user.click(toggle);

    // Voltar para o Acontece na Semana pela navegação principal
    await user.click(within(mainNav).getByRole('button', { name: /acontece na semana/i }));

    await waitFor(() => {
      expect(within(mainNav).getByRole('button', { name: /^links$/i })).toBeInTheDocument();
      expect(screen.queryByRole('heading', { level: 2, name: /filosofia para viver/i })).not.toBeInTheDocument();
    });
  });

  it('permite editar os links de um mês em Gerenciar Calendário e reflete na tela Calendário Anual', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /admin/i }));
    await user.type(screen.getByLabelText(/e-mail/i), 'admin@pampulha.org');
    await user.type(screen.getByLabelText(/senha/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /entrar no painel/i }));

    await waitFor(() => {
      expect(screen.getByText(/painel de gestão pampulha/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /gerenciar calendário/i }));
    await user.click(
      screen.getByRole('button', {
        name: /editar evento anual: semana de filosofia de verão/i,
      })
    );

    const linkInput = screen.getByLabelText(/link \(url\)/i);
    await user.clear(linkInput);
    await user.type(linkInput, 'https://pampulha.org/verao-2027');
    await user.click(screen.getByRole('button', { name: /salvar evento/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/calendário de janeiro atualizado com sucesso/i)
      ).toBeInTheDocument();
    });

    const mainNav = screen.getByRole('navigation', { name: /navegação principal/i });
    await user.click(within(mainNav).getByRole('button', { name: /calendário anual/i }));

    await waitFor(() => {
      const januaryCard = screen.getByRole('article', { name: /^janeiro$/i });
      const updatedLink = within(januaryCard).getByRole('link', {
        name: /acessar link do evento: semana de filosofia de verão/i,
      });
      expect(updatedLink).toHaveAttribute('href', 'https://pampulha.org/verao-2027');
    });
  });

  it('permite cadastrar novo link em Gerenciar Links e reflete na aba pública Links', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /admin/i }));
    await user.type(screen.getByLabelText(/e-mail/i), 'admin@pampulha.org');
    await user.type(screen.getByLabelText(/senha/i), 'admin123');
    await user.click(screen.getByRole('button', { name: /entrar no painel/i }));

    await waitFor(() => {
      expect(screen.getByText(/painel de gestão pampulha/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /gerenciar links/i }));
    await user.click(screen.getByRole('button', { name: /adicionar novo link/i }));

    await user.type(screen.getByLabelText(/título do link/i), 'Biblioteca Virtual');
    await user.type(screen.getByLabelText(/url do link/i), 'https://biblioteca.acropolis.org.br');
    await user.type(screen.getByLabelText(/resumo breve/i), 'Acervo digital aberto para estudos.');
    await user.click(screen.getByRole('button', { name: /salvar link/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/link "biblioteca virtual" adicionado com sucesso/i)
      ).toBeInTheDocument();
    });

    const mainNav = screen.getByRole('navigation', { name: /navegação principal/i });
    await user.click(within(mainNav).getByRole('button', { name: /^links$/i }));

    await waitFor(() => {
      const addedLink = screen.getByRole('link', {
        name: /acessar link: biblioteca virtual/i,
      });
      expect(addedLink).toHaveAttribute('href', 'https://biblioteca.acropolis.org.br');
    });
  });
});
