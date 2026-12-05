import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

    it('exibe o vídeo de apresentação com poster, fonte mp4 e controle de reprodução', async () => {
      const user = userEvent.setup();

      render(
        <PresentationLandingPage
          config={DEFAULT_PRESENTATION_CONFIG}
          onBack={vi.fn()}
          onSubmitRegistration={vi.fn()}
        />
      );

      expect(
        screen.getByRole('heading', {
          name: /assista ao convite para a aula de apresentação/i,
        })
      ).toBeInTheDocument();

      const video = screen.getByLabelText(
        /vídeo de apresentação da aula de apresentação filosofia para viver/i
      ) as HTMLVideoElement;

      expect(video).toHaveAttribute('controls');
      expect(video).toHaveAttribute('poster', './video-aula-aberta-poster.jpg');

      const source = video.querySelector('source');
      expect(source).toHaveAttribute('src', './video-aula-aberta.mp4');
      expect(source).toHaveAttribute('type', 'video/mp4');

      const playMock = vi.fn().mockResolvedValue(undefined);
      const pauseMock = vi.fn();
      let isPaused = true;
      Object.defineProperty(video, 'play', { value: playMock, configurable: true });
      Object.defineProperty(video, 'pause', { value: pauseMock, configurable: true });
      Object.defineProperty(video, 'paused', {
        get: () => isPaused,
        configurable: true,
      });

      await user.click(screen.getByRole('button', { name: /assistir vídeo/i }));
      expect(playMock).toHaveBeenCalledTimes(1);

      isPaused = false;
      fireEvent.play(video);

      const pauseButton = screen.getByRole('button', { name: /pausar vídeo/i });
      expect(pauseButton).toBeInTheDocument();

      await user.click(pauseButton);
      expect(pauseMock).toHaveBeenCalledTimes(1);

      isPaused = true;
      fireEvent.pause(video);
      expect(
        screen.getByRole('button', { name: /assistir vídeo/i })
      ).toBeInTheDocument();
    });
  });
});
