import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { resetEventsToDefault } from './services/eventsService';
import { resetNewsToDefault } from './services/newsService';
import { resetPresentationToDefault } from './services/presentationService';
import { resetAnnualCalendarToDefault } from './services/annualCalendarService';
import { logoutUser } from './services/authService';

describe('App Principal - Pampulha', () => {
  beforeEach(async () => {
    localStorage.clear();
    resetEventsToDefault();
    resetNewsToDefault();
    resetPresentationToDefault();
    resetAnnualCalendarToDefault();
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

  it('permite navegar para a aba de Notícias Mensais e exibe os artigos', async () => {
    const user = userEvent.setup();
    render(<App />);

    const newsTab = screen.getByRole('button', { name: /notícias mensais/i });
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

  it('permite alternar entre Acontece na Semana e Notícias Mensais através da navegação principal', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /diário da pampulha/i })).toBeInTheDocument();

    const newsNavBtn = screen.getByRole('button', { name: /notícias mensais/i });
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
      expect(within(mainNav).getByRole('button', { name: /aula de apresentação/i })).toBeInTheDocument();
    });

    const navButtons = within(mainNav).getAllByRole('button');
    expect(navButtons.map((btn) => btn.textContent?.trim())).toEqual([
      expect.stringMatching(/acontece na semana/i),
      expect.stringMatching(/notícias mensais/i),
      expect.stringMatching(/calendário anual/i),
      expect.stringMatching(/aula de apresentação/i),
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

  it('destaca a Aula de Apresentação na capa, abre a landing page e permite inscrição', async () => {
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: /filosofia para viver/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /clique para saber mais/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 3, name: /por que estudar filosofia para viver/i })).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/nome completo/i), 'Lucas Andrade');
    await user.type(screen.getByLabelText(/e-mail/i), 'lucas@exemplo.com');
    await user.type(screen.getByLabelText(/whatsapp/i), '(31) 99876-5432');
    await user.click(screen.getByRole('button', { name: /confirmar inscrição gratuita/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 4, name: /vaga confirmada/i })).toBeInTheDocument();
    });
  });

  it('oculta o destaque sazonal e o atalho do menu quando desativado no Admin', async () => {
    const user = userEvent.setup();
    render(<App />);

    const mainNav = screen.getByRole('navigation', { name: /navegação principal/i });
    await waitFor(() => {
      expect(within(mainNav).getByRole('button', { name: /aula de apresentação/i })).toBeInTheDocument();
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
      expect(within(mainNav).queryByRole('button', { name: /aula de apresentação/i })).not.toBeInTheDocument();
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
});
