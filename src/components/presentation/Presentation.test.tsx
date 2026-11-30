import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PresentationBanner } from './PresentationBanner';
import { PresentationLandingPage } from './PresentationLandingPage';
import { DEFAULT_PRESENTATION_CONFIG } from '../../services/presentationService';

describe('Componentes da Aula de Apresentação', () => {
  describe('PresentationBanner', () => {
    it('não renderiza quando o destaque sazonal está desativado', () => {
      render(
        <PresentationBanner
          config={{ ...DEFAULT_PRESENTATION_CONFIG, isActive: false }}
          onOpenPresentation={vi.fn()}
        />
      );

      expect(
        screen.queryByRole('heading', { name: /filosofia para viver/i })
      ).not.toBeInTheDocument();
    });

    it('exibe os detalhes do evento e aciona a abertura da landing page', async () => {
      const user = userEvent.setup();
      const handleOpen = vi.fn();

      render(
        <PresentationBanner
          config={DEFAULT_PRESENTATION_CONFIG}
          onOpenPresentation={handleOpen}
        />
      );

      expect(
        screen.getByRole('heading', { name: /filosofia para viver/i })
      ).toBeInTheDocument();
      expect(
        screen.getByText(/27 de janeiro de 2027, às 19h30/i)
      ).toBeInTheDocument();

      await user.click(
        screen.getByRole('button', { name: /clique para saber mais/i })
      );
      expect(handleOpen).toHaveBeenCalledTimes(1);
    });

    it('permite minimizar e expandir o destaque na sessão', async () => {
      const user = userEvent.setup();
      const handleToggle = vi.fn();

      const { rerender } = render(
        <PresentationBanner
          config={DEFAULT_PRESENTATION_CONFIG}
          onOpenPresentation={vi.fn()}
          isCollapsed={false}
          onToggleCollapse={handleToggle}
        />
      );

      await user.click(
        screen.getByRole('button', {
          name: /minimizar destaque da aula de apresentação/i,
        })
      );
      expect(handleToggle).toHaveBeenCalledTimes(1);

      rerender(
        <PresentationBanner
          config={DEFAULT_PRESENTATION_CONFIG}
          onOpenPresentation={vi.fn()}
          isCollapsed={true}
          onToggleCollapse={handleToggle}
        />
      );

      expect(
        screen.getByRole('button', {
          name: /expandir destaque da aula de apresentação/i,
        })
      ).toBeInTheDocument();
    });
  });

  describe('PresentationLandingPage', () => {
    it('alterna entre as abas do programa do curso e volta para o Diário', async () => {
      const user = userEvent.setup();
      const handleBack = vi.fn();

      render(
        <PresentationLandingPage
          config={DEFAULT_PRESENTATION_CONFIG}
          onBack={handleBack}
          onSubmitRegistration={vi.fn()}
        />
      );

      expect(
        screen.getByRole('heading', {
          name: /potencializar a ética e os valores humanos/i,
        })
      ).toBeInTheDocument();

      await user.click(
        screen.getByRole('tab', { name: /relações humanas/i })
      );

      expect(
        screen.getByRole('heading', {
          name: /para melhorar as relações humanas/i,
        })
      ).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /voltar ao diário/i }));
      expect(handleBack).toHaveBeenCalledTimes(1);
    });

    it('valida campos obrigatórios e envia inscrição com sucesso', async () => {
      const user = userEvent.setup();
      const handleSubmit = vi.fn().mockResolvedValue({
        registration: {
          id: 'reg-1',
          name: 'Ana Paula',
          email: 'ana@exemplo.com',
          whatsapp: '(31) 99999-0000',
          eventDateLabel: DEFAULT_PRESENTATION_CONFIG.dateLabel,
          createdAt: '2026-11-30T10:00:00Z',
        },
        syncedToCloud: false,
      });

      render(
        <PresentationLandingPage
          config={DEFAULT_PRESENTATION_CONFIG}
          onBack={vi.fn()}
          onSubmitRegistration={handleSubmit}
        />
      );

      await user.click(
        screen.getByRole('button', { name: /confirmar inscrição gratuita/i })
      );
      expect(screen.getByRole('alert')).toHaveTextContent(
        /preencha nome, e-mail válido e whatsapp/i
      );
      expect(handleSubmit).not.toHaveBeenCalled();

      await user.type(screen.getByLabelText(/nome completo/i), 'Ana Paula');
      await user.type(screen.getByLabelText(/e-mail/i), 'ana@exemplo.com');
      await user.type(screen.getByLabelText(/whatsapp/i), '(31) 99999-0000');

      await user.click(
        screen.getByRole('button', { name: /confirmar inscrição gratuita/i })
      );

      await waitFor(() => {
        expect(
          screen.getByRole('heading', { name: /vaga confirmada/i })
        ).toBeInTheDocument();
      });

      expect(handleSubmit).toHaveBeenCalledWith({
        name: 'Ana Paula',
        email: 'ana@exemplo.com',
        whatsapp: '(31) 99999-0000',
        eventDateLabel: DEFAULT_PRESENTATION_CONFIG.dateLabel,
      });
    });
  });
});
