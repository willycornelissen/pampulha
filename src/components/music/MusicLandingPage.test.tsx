import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MusicLandingPage } from './MusicLandingPage';

describe('MusicLandingPage', () => {
  it('exibe os eventos de Apreciação Musical e Imersão Musical com os dois cartazes e o repertório', () => {
    render(<MusicLandingPage onBack={vi.fn()} />);

    expect(
      screen.getByRole('heading', { level: 2, name: /a beleza da forma musical/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { level: 3, name: /apreciação musical/i })
    ).toBeInTheDocument();
    expect(
      screen.getAllByText(/13 de fevereiro, 19 horas/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(/entrada gratuita/i).length
    ).toBeGreaterThanOrEqual(1);

    expect(
      screen.getByRole('heading', { level: 3, name: /imersão musical/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/19 de fevereiro de 2027 \| sexta-feira, 20h/i)
    ).toBeInTheDocument();

    const concertLink = screen.getByRole('link', {
      name: /página oficial do concerto na orquestra filarmônica de minas gerais/i,
    });
    expect(concertLink).toHaveAttribute(
      'href',
      'https://filarmonica.art.br/event/o-comeco-de-uma-grande-temporada/'
    );
    expect(concertLink).toHaveAttribute('target', '_blank');
    expect(
      screen.getAllByText(/fabio mechetti/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(/estefan iatcekiw/i).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/terra brasilis: fantasia sobre o hino nacional brasileiro/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/concerto para piano nº 1 em mi bemol maior/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/sinfonia nº 3 em mi bemol maior, op\. 55, "heroica"/i)
    ).toBeInTheDocument();

    expect(
      screen.getByAltText(/cartaz de divulgação do evento apreciação musical/i)
    ).toBeInTheDocument();
    expect(
      screen.getByAltText(/cartaz de divulgação do evento imersão musical/i)
    ).toBeInTheDocument();
  });

  it('permite ampliar e fechar um cartaz de divulgação e voltar ao Diário', async () => {
    const user = userEvent.setup();
    const handleBack = vi.fn();

    render(<MusicLandingPage onBack={handleBack} />);

    const zoomButtons = screen.getAllByRole('button', {
      name: /ampliar cartaz de divulgação/i,
    });
    await user.click(zoomButtons[0]!);

    expect(
      screen.getByRole('dialog', {
        name: /apreciação musical — a beleza da forma musical/i,
      })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /fechar cartaz ampliado/i })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /voltar ao diário$/i }));
    expect(handleBack).toHaveBeenCalledTimes(1);
  });
});
