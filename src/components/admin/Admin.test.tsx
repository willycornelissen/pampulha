import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AdminLoginModal } from './AdminLoginModal';
import { AdminDashboard } from './AdminDashboard';
import { EventFormModal } from './EventFormModal';
import { NewsFormModal } from './NewsFormModal';
import { LinkFormModal } from './LinkFormModal';
import { AuthUser } from '../../types/auth';
import { PampulhaEvent } from '../../types/event';
import { NewsItem } from '../../types/news';
import { PresentationRegistration } from '../../types/presentation';
import { DEFAULT_PRESENTATION_CONFIG } from '../../services/presentationService';
import { ANNUAL_CALENDAR_MONTHS } from '../../data/annualCalendar';
import { CURATED_LINKS } from '../../data/curatedLinks';

const mockUser: AuthUser = {
  uid: 'usr-1',
  email: 'admin@pampulha.org',
  displayName: 'Admin Teste',
};

const mockEvent: PampulhaEvent = {
  id: 'evt-1',
  title: 'Evento Teste Admin',
  description: 'Desc',
  type: 'palestra',
  date: '2026-11-20',
  time: '19:30',
  location: 'Sede Pampulha',
  isFree: true,
  createdAt: '2026-11-01T00:00:00Z',
  updatedAt: '2026-11-01T00:00:00Z',
};

const mockNews: NewsItem = {
  id: 'news-1',
  title: 'Notícia Teste Admin',
  summary: 'Resumo',
  content: 'Conteudo',
  category: 'comunicado',
  publishedAt: '2026-11-01',
  isPublished: true,
  createdAt: '2026-11-01T00:00:00Z',
  updatedAt: '2026-11-01T00:00:00Z',
};

describe('Componentes Administrativos', () => {
  describe('AdminLoginModal', () => {
    it('permite preencher e enviar formulário de login com sucesso', async () => {
      const user = userEvent.setup();
      const handleSuccess = vi.fn();
      const handleClose = vi.fn();

      render(
        <AdminLoginModal
          isOpen={true}
          onClose={handleClose}
          onSuccess={handleSuccess}
        />
      );

      const emailInput = screen.getByLabelText(/e-mail/i);
      const passwordInput = screen.getByLabelText(/senha/i);
      const submitBtn = screen.getByRole('button', { name: /entrar no painel/i });

      await user.type(emailInput, 'admin@pampulha.org');
      await user.type(passwordInput, 'admin123');
      await user.click(submitBtn);

      expect(handleSuccess).toHaveBeenCalled();
      expect(handleClose).toHaveBeenCalled();
    });

    it('não renderiza quando isOpen é falso', () => {
      render(
        <AdminLoginModal
          isOpen={false}
          onClose={vi.fn()}
          onSuccess={vi.fn()}
        />
      );
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  describe('EventFormModal', () => {
    it('permite cadastrar um novo evento preenchendo os campos obrigatórios e sem link de inscrição', async () => {
      const user = userEvent.setup();
      const handleSave = vi.fn();
      const handleClose = vi.fn();

      render(
        <EventFormModal
          isOpen={true}
          event={null}
          onClose={handleClose}
          onSave={handleSave}
        />
      );

      expect(screen.getByRole('heading', { level: 2, name: /novo evento no calendário/i })).toBeInTheDocument();

      const titleInput = screen.getByLabelText(/título da atividade/i);
      await user.clear(titleInput);
      await user.type(titleInput, 'Palestra Especial de Filosofia');

      const descInput = screen.getByLabelText(/descrição \/ resumo/i);
      await user.clear(descInput);
      await user.type(descInput, 'Introdução aos clássicos da filosofia');

      // Link de inscrição é opcional e não preenchido
      const linkInput = screen.getByLabelText(/link de inscrição/i);
      expect(linkInput).toHaveValue('');

      const submitBtn = screen.getByRole('button', { name: /salvar evento/i });
      await user.click(submitBtn);

      expect(handleSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Palestra Especial de Filosofia',
          description: 'Introdução aos clássicos da filosofia',
          location: 'Nova Acrópole Pampulha - Av. Portugal, 1234',
        })
      );
      expect(handleClose).toHaveBeenCalled();
    });

    it('exibe erro de validação quando campos obrigatórios não são preenchidos', async () => {
      const user = userEvent.setup();
      const handleSave = vi.fn();
      const handleClose = vi.fn();

      render(
        <EventFormModal
          isOpen={true}
          event={null}
          onClose={handleClose}
          onSave={handleSave}
        />
      );

      // Limpar título
      const titleInput = screen.getByLabelText(/título da atividade/i);
      await user.clear(titleInput);

      const submitBtn = screen.getByRole('button', { name: /salvar evento/i });
      await user.click(submitBtn);

      expect(screen.getByText(/campos obrigatórios/i)).toBeInTheDocument();
      expect(handleSave).not.toHaveBeenCalled();
      expect(handleClose).not.toHaveBeenCalled();
    });

    it('carrega dados existentes para edição', async () => {
      const handleSave = vi.fn();

      render(
        <EventFormModal
          isOpen={true}
          event={mockEvent}
          onClose={vi.fn()}
          onSave={handleSave}
        />
      );

      expect(screen.getByRole('heading', { level: 2, name: /editar evento do calendário/i })).toBeInTheDocument();
      expect(screen.getByDisplayValue(mockEvent.title)).toBeInTheDocument();
    });
  });

  describe('NewsFormModal', () => {
    it('permite criar uma nova notícia preenchendo os campos', async () => {
      const user = userEvent.setup();
      const handleSave = vi.fn();
      const handleClose = vi.fn();

      render(
        <NewsFormModal
          isOpen={true}
          news={null}
          onClose={handleClose}
          onSave={handleSave}
        />
      );

      expect(screen.getByRole('heading', { level: 2, name: /nova notícia \/ comunicado/i })).toBeInTheDocument();

      const titleInput = screen.getByLabelText(/título da notícia/i);
      const linkInput = screen.getByLabelText(/link \(opcional\)/i);
      const summaryInput = screen.getByLabelText(/resumo breve/i);
      const contentInput = screen.getByLabelText(/conteúdo completo/i);

      await user.type(titleInput, 'Título da Notícia Criada');
      await user.type(linkInput, 'https://novaacropole.org.br/pampulha');
      await user.type(summaryInput, 'Resumo do post');
      await user.type(contentInput, 'Conteúdo completo da notícia...');

      const submitBtn = screen.getByRole('button', { name: /salvar notícia/i });
      await user.click(submitBtn);

      expect(handleSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Título da Notícia Criada',
          link: 'https://novaacropole.org.br/pampulha',
          summary: 'Resumo do post',
        })
      );
      expect(handleClose).toHaveBeenCalled();
    });

    it('exibe pré-visualização quando há imagem e permite remover', async () => {
      const user = userEvent.setup();
      const handleSave = vi.fn();
      const handleClose = vi.fn();
      const newsWithImage: NewsItem = {
        ...mockNews,
        imageUrl: 'https://exemplo.com/foto.jpg',
      };

      render(
        <NewsFormModal
          isOpen={true}
          news={newsWithImage}
          onClose={handleClose}
          onSave={handleSave}
        />
      );

      const previewImg = screen.getByRole('img', { name: /pré-visualização da notícia/i });
      expect(previewImg).toBeInTheDocument();
      expect(previewImg).toHaveAttribute('src', 'https://exemplo.com/foto.jpg');

      const removeBtn = screen.getByRole('button', { name: /remover foto/i });
      await user.click(removeBtn);

      expect(screen.queryByRole('img', { name: /pré-visualização da notícia/i })).not.toBeInTheDocument();

      const submitBtn = screen.getByRole('button', { name: /salvar notícia/i });
      await user.click(submitBtn);

      expect(handleSave).toHaveBeenCalledWith(
        expect.objectContaining({
          imageUrl: undefined,
        })
      );
    });

    it('permite selecionar um arquivo de imagem para upload', async () => {
      const user = userEvent.setup();
      const handleSave = vi.fn();
      const handleClose = vi.fn();

      render(
        <NewsFormModal
          isOpen={true}
          news={null}
          onClose={handleClose}
          onSave={handleSave}
        />
      );

      const titleInput = screen.getByLabelText(/título da notícia/i);
      const summaryInput = screen.getByLabelText(/resumo breve/i);
      const contentInput = screen.getByLabelText(/conteúdo completo/i);
      await user.type(titleInput, 'Notícia com Upload');
      await user.type(summaryInput, 'Resumo com upload');
      await user.type(contentInput, 'Conteúdo com upload');

      const fileInput = document.querySelector<HTMLInputElement>('#news-file-upload');
      expect(fileInput).toBeInTheDocument();

      const fakeFile = new File(['fake-image-bytes'], 'foto-pampulha.jpg', { type: 'image/jpeg' });
      if (fileInput) {
        await user.upload(fileInput, fakeFile);
      }

      const previewImg = await screen.findByRole('img', { name: /pré-visualização da notícia/i });
      expect(previewImg).toBeInTheDocument();

      const submitBtn = screen.getByRole('button', { name: /salvar notícia/i });
      await user.click(submitBtn);

      expect(handleSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Notícia com Upload',
          imageUrl: expect.stringContaining('data:image/'),
        })
      );
    });
  });

  describe('LinkFormModal', () => {
    it('permite criar um novo link preenchendo os campos obrigatórios', async () => {
      const user = userEvent.setup();
      const handleSave = vi.fn().mockResolvedValue(undefined);
      const handleClose = vi.fn();

      render(
        <LinkFormModal
          isOpen={true}
          link={null}
          onClose={handleClose}
          onSave={handleSave}
        />
      );

      expect(
        screen.getByRole('heading', { level: 2, name: /novo link selecionado/i })
      ).toBeInTheDocument();

      await user.type(screen.getByLabelText(/título do link/i), 'Biblioteca Virtual');
      await user.type(
        screen.getByLabelText(/url do link/i),
        'https://www.biblioteca.acropolis.org.br/'
      );
      await user.selectOptions(screen.getByLabelText(/categoria/i), 'cultura');
      await user.selectOptions(screen.getByLabelText(/ícone de destaque/i), 'book-open');
      await user.type(
        screen.getByLabelText(/resumo breve/i),
        'Acervo de livros e artigos clássicos.'
      );

      await user.click(screen.getByRole('button', { name: /salvar link/i }));

      expect(handleSave).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Biblioteca Virtual',
          url: 'https://www.biblioteca.acropolis.org.br/',
          displayUrl: 'biblioteca.acropolis.org.br',
          category: 'cultura',
          categoryLabel: 'Cultura',
          icon: 'book-open',
          summary: 'Acervo de livros e artigos clássicos.',
        })
      );
      expect(handleClose).toHaveBeenCalled();
    });

    it('valida URL sem protocolo http/https e permite editar link existente', async () => {
      const user = userEvent.setup();
      const handleSave = vi.fn().mockResolvedValue(undefined);
      const handleClose = vi.fn();

      render(
        <LinkFormModal
          isOpen={true}
          link={CURATED_LINKS[0]!}
          onClose={handleClose}
          onSave={handleSave}
        />
      );

      expect(
        screen.getByRole('heading', { level: 2, name: /editar link/i })
      ).toBeInTheDocument();

      const urlInput = screen.getByLabelText(/url do link/i);
      await user.clear(urlInput);
      await user.type(urlInput, 'ftp://invalido.com');
      await user.click(screen.getByRole('button', { name: /salvar link/i }));

      expect(handleSave).not.toHaveBeenCalled();

      await user.clear(urlInput);
      await user.type(urlInput, 'https://bussola-estoica.web.app/diario');
      await user.click(screen.getByRole('button', { name: /salvar link/i }));

      expect(handleSave).toHaveBeenCalledWith(
        expect.objectContaining({
          id: CURATED_LINKS[0]!.id,
          url: 'https://bussola-estoica.web.app/diario',
          displayUrl: 'bussola-estoica.web.app/diario',
        })
      );
      expect(handleClose).toHaveBeenCalled();
    });
  });

  describe('AdminDashboard', () => {
    it('renderiza o painel com as abas de gerenciamento e dados', async () => {
      const user = userEvent.setup();
      const handleSaveEvent = vi.fn();
      const handleDeleteEvent = vi.fn();
      const handleSaveNews = vi.fn();
      const handleDeleteNews = vi.fn();
      const handleLogout = vi.fn();

      render(
        <AdminDashboard
          user={mockUser}
          events={[mockEvent]}
          news={[mockNews]}
          onSaveEvent={handleSaveEvent}
          onDeleteEvent={handleDeleteEvent}
          onSaveNews={handleSaveNews}
          onDeleteNews={handleDeleteNews}
          onLogout={handleLogout}
        />
      );

      expect(screen.getByText('Painel de Gestão Pampulha')).toBeInTheDocument();
      expect(screen.getByText(mockEvent.title)).toBeInTheDocument();

      // Abrir modal de criação de evento
      const addEventBtn = screen.getByRole('button', { name: /adicionar novo evento/i });
      await user.click(addEventBtn);
      expect(screen.getByRole('heading', { level: 2, name: /novo evento no calendário/i })).toBeInTheDocument();

      // Fechar modal
      const closeBtn = screen.getByLabelText(/fechar formulário de evento/i);
      await user.click(closeBtn);

      // Alternar para aba notícias
      const newsTab = screen.getByRole('button', { name: /gerenciar notícias/i });
      await user.click(newsTab);

      expect(screen.getByText(mockNews.title)).toBeInTheDocument();

      // Clicar em logout
      const logoutBtn = screen.getByRole('button', { name: /sair do painel administrativo/i });
      await user.click(logoutBtn);

      expect(handleLogout).toHaveBeenCalledTimes(1);
    });

    it('permite gerenciar o destaque sazonal e os inscritos na aba Destaque Sazonal', async () => {
      const user = userEvent.setup();
      const handleSaveConfig = vi.fn().mockResolvedValue(undefined);
      const handleDeleteRegistration = vi.fn().mockResolvedValue(undefined);
      const mockRegistration: PresentationRegistration = {
        id: 'reg-1',
        name: 'Carlos Mendes',
        email: 'carlos@exemplo.com',
        whatsapp: '(31) 99999-1234',
        eventDateLabel: DEFAULT_PRESENTATION_CONFIG.dateLabel,
        createdAt: '2026-11-30T10:00:00Z',
      };

      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

      render(
        <AdminDashboard
          user={mockUser}
          events={[mockEvent]}
          news={[mockNews]}
          presentationConfig={DEFAULT_PRESENTATION_CONFIG}
          registrations={[mockRegistration]}
          onSaveEvent={vi.fn()}
          onDeleteEvent={vi.fn()}
          onSaveNews={vi.fn()}
          onDeleteNews={vi.fn()}
          onSavePresentationConfig={handleSaveConfig}
          onDeleteRegistration={handleDeleteRegistration}
          onLogout={vi.fn()}
        />
      );

      await user.click(
        screen.getByRole('button', { name: /destaque sazonal/i })
      );

      expect(screen.getByText('Carlos Mendes')).toBeInTheDocument();

      const toggleSwitch = screen.getByRole('switch', {
        name: /exibir destaque na tela principal/i,
      });
      expect(toggleSwitch).toHaveAttribute('aria-checked', 'true');
      await user.click(toggleSwitch);

      expect(handleSaveConfig).toHaveBeenCalledWith(
        expect.objectContaining({ isActive: false })
      );

      await user.click(
        screen.getByRole('button', { name: /excluir inscrição: carlos mendes/i })
      );
      expect(handleDeleteRegistration).toHaveBeenCalledWith('reg-1');

      confirmSpy.mockRestore();
    });

    it('reverte a chave e exibe instruções de regras quando ocorre erro de permissão no Firestore', async () => {
      const user = userEvent.setup();
      const handleSaveConfig = vi
        .fn()
        .mockRejectedValue(new Error('Missing or insufficient permissions.'));

      render(
        <AdminDashboard
          user={mockUser}
          events={[mockEvent]}
          news={[mockNews]}
          presentationConfig={DEFAULT_PRESENTATION_CONFIG}
          registrations={[]}
          onSaveEvent={vi.fn()}
          onDeleteEvent={vi.fn()}
          onSaveNews={vi.fn()}
          onDeleteNews={vi.fn()}
          onSavePresentationConfig={handleSaveConfig}
          onDeleteRegistration={vi.fn()}
          onLogout={vi.fn()}
        />
      );

      await user.click(
        screen.getByRole('button', { name: /destaque sazonal/i })
      );

      const toggleSwitch = screen.getByRole('switch', {
        name: /exibir destaque na tela principal/i,
      });
      expect(toggleSwitch).toHaveAttribute('aria-checked', 'true');

      await user.click(toggleSwitch);

      expect(toggleSwitch).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByRole('status')).toHaveTextContent(
        /missing or insufficient permissions/i
      );
      expect(screen.getByText(/match \/presentation\/\{docId\}/i)).toBeInTheDocument();
    });

    it('exibe a aba Gerenciar Calendário após Gerenciar Notícias e permite adicionar, editar e excluir links dos meses', async () => {
      const user = userEvent.setup();
      const handleSaveAnnualCalendar = vi.fn().mockResolvedValue(undefined);
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

      render(
        <AdminDashboard
          user={mockUser}
          events={[mockEvent]}
          news={[mockNews]}
          annualCalendarMonths={ANNUAL_CALENDAR_MONTHS}
          onSaveEvent={vi.fn()}
          onDeleteEvent={vi.fn()}
          onSaveNews={vi.fn()}
          onDeleteNews={vi.fn()}
          onSaveAnnualCalendar={handleSaveAnnualCalendar}
          onLogout={vi.fn()}
        />
      );

      const weekBtn = screen.getByRole('button', { name: /gerenciar acontece na semana/i });
      const newsBtn = screen.getByRole('button', { name: /gerenciar notícias/i });
      const annualBtn = screen.getByRole('button', { name: /gerenciar calendário/i });
      const seasonalBtn = screen.getByRole('button', { name: /destaque sazonal/i });

      // Ordem: Acontece na Semana -> Notícias -> Calendário -> Destaque Sazonal
      expect(
        weekBtn.compareDocumentPosition(newsBtn) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
      expect(
        newsBtn.compareDocumentPosition(annualBtn) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
      expect(
        annualBtn.compareDocumentPosition(seasonalBtn) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();

      await user.click(annualBtn);
      expect(screen.getByText(/links e eventos do calendário anual/i)).toBeInTheDocument();

      // Editar evento existente de Janeiro
      await user.click(
        screen.getByRole('button', {
          name: /editar evento anual: semana de filosofia de verão/i,
        })
      );
      const linkInput = screen.getByLabelText(/link \(url\)/i);
      await user.clear(linkInput);
      await user.type(linkInput, 'https://acropolis.org.br/janeiro-novo');
      await user.click(screen.getByRole('button', { name: /salvar evento/i }));

      expect(handleSaveAnnualCalendar).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            monthIndex: 0,
            events: [
              expect.objectContaining({
                title: 'Semana de Filosofia de Verão',
                link: 'https://acropolis.org.br/janeiro-novo',
              }),
            ],
          }),
        ])
      );

      // Adicionar evento em Fevereiro
      await user.click(
        screen.getByRole('button', { name: /adicionar evento em fevereiro/i })
      );
      await user.type(screen.getByLabelText(/título do evento/i), 'Café Filosófico');
      await user.type(screen.getByLabelText(/data \/ período/i), '25 de Fev');
      await user.type(screen.getByLabelText(/link \(url\)/i), 'https://acropolis.org.br/cafe');
      await user.click(screen.getByRole('button', { name: /salvar evento/i }));

      expect(handleSaveAnnualCalendar).toHaveBeenLastCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            monthIndex: 1,
            events: expect.arrayContaining([
              expect.objectContaining({
                title: 'Café Filosófico',
                dateLabel: '25 de Fev',
                link: 'https://acropolis.org.br/cafe',
              }),
            ]),
          }),
        ])
      );

      // Excluir evento de Março
      await user.click(
        screen.getByRole('button', {
          name: /excluir evento anual: dia mundial da poesia — sarau filosófico/i,
        })
      );
      expect(handleSaveAnnualCalendar).toHaveBeenLastCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            monthIndex: 2,
            events: [],
          }),
        ])
      );

      confirmSpy.mockRestore();
    });

    it('exibe instruções de regras do Firestore quando ocorre erro PERMISSION_DENIED em Gerenciar Calendário', async () => {
      const user = userEvent.setup();
      const handleSaveAnnualCalendar = vi
        .fn()
        .mockRejectedValue(
          new Error('Permissão negada no Firestore (PERMISSION_DENIED).')
        );
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

      render(
        <AdminDashboard
          user={mockUser}
          events={[mockEvent]}
          news={[mockNews]}
          annualCalendarMonths={ANNUAL_CALENDAR_MONTHS}
          onSaveEvent={vi.fn()}
          onDeleteEvent={vi.fn()}
          onSaveNews={vi.fn()}
          onDeleteNews={vi.fn()}
          onSaveAnnualCalendar={handleSaveAnnualCalendar}
          onLogout={vi.fn()}
        />
      );

      await user.click(screen.getByRole('button', { name: /gerenciar calendário/i }));
      await user.click(
        screen.getByRole('button', {
          name: /excluir evento anual: semana de filosofia de verão/i,
        })
      );

      expect(screen.getByRole('status')).toHaveTextContent(/permission_denied/i);
      expect(screen.getByText(/match \/annual_calendar\/\{docId\}/i)).toBeInTheDocument();

      confirmSpy.mockRestore();
    });

    it('exibe a aba Gerenciar Links após Gerenciar Calendário e permite adicionar, editar e excluir links', async () => {
      const user = userEvent.setup();
      const handleSaveCuratedLinks = vi.fn().mockResolvedValue(undefined);
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

      render(
        <AdminDashboard
          user={mockUser}
          events={[mockEvent]}
          news={[mockNews]}
          annualCalendarMonths={ANNUAL_CALENDAR_MONTHS}
          curatedLinks={CURATED_LINKS}
          onSaveEvent={vi.fn()}
          onDeleteEvent={vi.fn()}
          onSaveNews={vi.fn()}
          onDeleteNews={vi.fn()}
          onSaveCuratedLinks={handleSaveCuratedLinks}
          onLogout={vi.fn()}
        />
      );

      const annualBtn = screen.getByRole('button', { name: /gerenciar calendário/i });
      const linksBtn = screen.getByRole('button', { name: /gerenciar links/i });
      const seasonalBtn = screen.getByRole('button', { name: /destaque sazonal/i });

      expect(
        annualBtn.compareDocumentPosition(linksBtn) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
      expect(
        linksBtn.compareDocumentPosition(seasonalBtn) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();

      await user.click(linksBtn);
      expect(screen.getByText('Bússola Estóica')).toBeInTheDocument();
      expect(screen.getByText('Diário de Castália')).toBeInTheDocument();

      // Adicionar novo link
      await user.click(screen.getByRole('button', { name: /adicionar novo link/i }));
      await user.type(screen.getByLabelText(/título do link/i), 'Revista Esfinge');
      await user.type(screen.getByLabelText(/url do link/i), 'https://revistaesfinge.com');
      await user.type(screen.getByLabelText(/resumo breve/i), 'Artigos filosóficos e culturais.');
      await user.click(screen.getByRole('button', { name: /salvar link/i }));

      expect(handleSaveCuratedLinks).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ title: 'Bússola Estóica' }),
          expect.objectContaining({ title: 'Diário de Castália' }),
          expect.objectContaining({
            title: 'Revista Esfinge',
            url: 'https://revistaesfinge.com',
            displayUrl: 'revistaesfinge.com',
          }),
        ])
      );

      // Editar link existente
      await user.click(
        screen.getByRole('button', { name: /editar link: bússola estóica/i })
      );
      const titleInput = screen.getByLabelText(/título do link/i);
      await user.clear(titleInput);
      await user.type(titleInput, 'Bússola Estóica Atualizada');
      await user.click(screen.getByRole('button', { name: /salvar link/i }));

      expect(handleSaveCuratedLinks).toHaveBeenLastCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            id: 'bussola-estoica',
            title: 'Bússola Estóica Atualizada',
          }),
        ])
      );

      // Excluir link
      await user.click(
        screen.getByRole('button', { name: /excluir link: diário de castália/i })
      );
      expect(handleSaveCuratedLinks).toHaveBeenLastCalledWith([
        expect.objectContaining({ id: 'bussola-estoica' }),
      ]);

      confirmSpy.mockRestore();
    });

    it('exibe instruções de regras do Firestore quando ocorre erro PERMISSION_DENIED em Gerenciar Links', async () => {
      const user = userEvent.setup();
      const handleSaveCuratedLinks = vi
        .fn()
        .mockRejectedValue(
          new Error('Permissão negada no Firestore (PERMISSION_DENIED).')
        );
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

      render(
        <AdminDashboard
          user={mockUser}
          events={[mockEvent]}
          news={[mockNews]}
          curatedLinks={CURATED_LINKS}
          onSaveEvent={vi.fn()}
          onDeleteEvent={vi.fn()}
          onSaveNews={vi.fn()}
          onDeleteNews={vi.fn()}
          onSaveCuratedLinks={handleSaveCuratedLinks}
          onLogout={vi.fn()}
        />
      );

      await user.click(screen.getByRole('button', { name: /gerenciar links/i }));
      await user.click(
        screen.getByRole('button', { name: /excluir link: bússola estóica/i })
      );

      expect(screen.getByRole('status')).toHaveTextContent(/permission_denied/i);
      expect(screen.getByText(/match \/curated_links\/\{docId\}/i)).toBeInTheDocument();

      confirmSpy.mockRestore();
    });
  });
});
