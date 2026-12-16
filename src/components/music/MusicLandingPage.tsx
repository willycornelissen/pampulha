import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Expand,
  ExternalLink,
  MapPin,
  Music,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { HeroGeometryCanvas } from '../presentation/HeroGeometryCanvas';
import apreciacaoPoster from '../../assets/musica/Apreciacao1.jpeg';
import imersaoPoster from '../../assets/musica/Imersao1.jpeg';

const FILARMONICA_EVENT_URL =
  'https://filarmonica.art.br/event/o-comeco-de-uma-grande-temporada/';

interface RepertoireWork {
  composer: string;
  title: string;
  detail: string;
  borderClass: string;
  titleClass: string;
  featured?: boolean;
}

interface PosterPreview {
  src: string;
  title: string;
  alt: string;
}

const REPERTOIRE_WORKS: RepertoireWork[] = [
  {
    composer: 'C. Assad',
    title: 'Terra Brasilis: Fantasia sobre o Hino Nacional Brasileiro',
    detail:
      'Abertura do concerto com diálogo contemporâneo sobre temas da música brasileira.',
    borderClass: 'border-t-[#3e4095]',
    titleClass: 'text-[#3e4095] dark:text-[#818cf8]',
  },
  {
    composer: 'Liszt',
    title: 'Concerto para piano nº 1 em Mi bemol maior',
    detail:
      'Brilhantismo romântico e diálogo entre orquestra e solista, com Estefan Iatcekiw ao piano.',
    borderClass: 'border-t-[#f39300]',
    titleClass: 'text-[#c97800] dark:text-[#fbbf24]',
    featured: true,
  },
  {
    composer: 'Beethoven',
    title: 'Sinfonia nº 3 em Mi bemol maior, op. 55, "Heroica"',
    detail:
      'Marco da arquitetura sinfônica ocidental, celebrando forma, tensão dramática e nobreza.',
    borderClass: 'border-t-[#ed3238]',
    titleClass: 'text-[#ed3238] dark:text-[#fca5a5]',
  },
];

interface MusicLandingPageProps {
  onBack: () => void;
}

export const MusicLandingPage: React.FC<MusicLandingPageProps> = ({
  onBack,
}) => {
  const [expandedPoster, setExpandedPoster] = useState<PosterPreview | null>(
    null
  );

  useEffect(() => {
    if (!expandedPoster) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpandedPoster(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedPoster]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="rounded-3xl overflow-hidden border border-stone-200 dark:border-slate-800 shadow-xl bg-[#d8d9db] dark:bg-[#0c1815] transition-colors">
      {/* Barra contextual da Landing Page */}
      <div className="bg-[#086357] text-white border-b border-white/15 px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Voltar ao Diário</span>
          </button>

          <img
            src="./logo-nova-acropole.svg"
            alt="Nova Acrópole"
            className="h-9 w-auto brightness-0 invert hidden sm:block"
            width={141}
            height={82}
          />
        </div>

        <nav
          aria-label="Seções da Programação Musical"
          className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => scrollToSection('musica-apreciacao')}
            className="text-white/90 hover:text-[#fcd34d] transition-colors cursor-pointer"
          >
            Apreciação Musical
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('musica-imersao')}
            className="text-white/90 hover:text-[#fcd34d] transition-colors cursor-pointer"
          >
            Imersão Musical
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('musica-repertorio')}
            className="text-white/90 hover:text-[#fcd34d] transition-colors cursor-pointer"
          >
            Repertório
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('musica-agenda')}
            className="px-3 py-1 rounded-[8px_0_8px_8px] border border-white/60 hover:bg-white hover:text-[#086357] transition-colors cursor-pointer font-semibold"
          >
            Agenda Musical
          </button>
        </nav>
      </div>

      {/* Hero com Geometria Sutil e Shape Divider */}
      <section
        id="musica-inicio"
        className="relative py-16 sm:py-24 px-5 sm:px-8 text-white overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at center, #0a786a 0%, #086357 58%, #00453d 100%)',
        }}
      >
        <HeroGeometryCanvas
          centerXFactor={0.5}
          centerYFactor={0.52}
          radiusFactor={0.34}
        />

        <div className="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#f39300]">
            Cultura &bull; Música &bull; Nova Acrópole Pampulha
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight text-balance">
            A Beleza da Forma Musical
          </h2>
          <p className="mt-5 mb-7 text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed text-pretty">
            Dois encontros complementares para compreender a arquitetura
            invisível da música e vivenciar sua expressão ao vivo: a palestra de{' '}
            <strong>Apreciação Musical</strong> na Sede Pampulha e a{' '}
            <strong>Imersão Musical</strong> com a Orquestra Filarmônica de
            Minas Gerais.
          </p>

          <div className="mb-8 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-white">
              <Calendar className="w-3.5 h-3.5 text-[#f39300]" aria-hidden="true" />
              <span>13 de Fevereiro, 19h &bull; Sede Pampulha</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-white">
              <Music className="w-3.5 h-3.5 text-[#f39300]" aria-hidden="true" />
              <span>19 de Fevereiro de 2027, 20h &bull; Sala Minas Gerais</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollToSection('musica-apreciacao')}
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-[10px_0_10px_10px] bg-[#f39300] hover:bg-[#fbbf24] text-[#14261c] text-xs font-bold uppercase tracking-[2px] shadow-lg shadow-black/20 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              Conhecer os Eventos
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('musica-repertorio')}
              className="inline-flex items-center justify-center px-7 py-3.5 rounded-[10px_0_10px_10px] border-2 border-white text-white hover:bg-[#d8d9db] hover:text-[#086357] text-xs font-bold uppercase tracking-[2px] transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              Ver Repertório
            </button>
          </div>
        </div>

        {/* Divisor orgânico inferior */}
        <div
          className="absolute left-0 bottom-[-1px] w-full overflow-hidden leading-none pointer-events-none rotate-180 z-10"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            className="block w-[calc(100%+1.3px)] h-8 sm:h-10 fill-[#f5f6f7] dark:fill-slate-950"
          >
            <path
              opacity="0.33"
              d="M473,67.3c-203.9,88.3-263.1-34-320.3,0C66,119.1,0,59.7,0,59.7V0h1000v59.7 c0,0-62.1,26.1-94.9,29.3c-32.8,3.3-62.8-12.3-75.8-22.1C806,49.6,745.3,8.7,694.9,4.7S492.4,59,473,67.3z"
            />
            <path
              opacity="0.66"
              d="M734,67.3c-45.5,0-77.2-23.2-129.1-39.1c-28.6-8.7-150.3-10.1-254,39.1 s-91.7-34.4-149.2,0C115.7,118.3,0,39.8,0,39.8V0h1000v36.5c0,0-28.2-18.5-92.1-18.5C810.2,18.1,775.7,67.3,734,67.3z"
            />
            <path d="M766.1,28.9c-200-57.5-266,65.5-395.1,19.5C242,1.8,242,5.4,184.8,20.6C128,35.8,132.3,44.9,89.9,52.5C28.6,63.7,0,0,0,0 h1000c0,0-9.9,40.9-83.6,48.1S829.6,47,766.1,28.9z" />
          </svg>
        </div>
      </section>

      {/* Seção 1: Apreciação Musical */}
      <section
        id="musica-apreciacao"
        aria-labelledby="musica-apreciacao-heading"
        className="py-14 sm:py-16 px-5 sm:px-8 bg-[#f5f6f7] dark:bg-slate-950 transition-colors"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-8 lg:gap-12 items-center">
          {/* Cartaz de Divulgação: Apreciação Musical */}
          <div className="space-y-3">
            <div className="p-2.5 sm:p-3 rounded-[18px_0_18px_18px] bg-gradient-to-br from-[#086357] via-[#05423a] to-[#14261c] border border-[#f39300]/45 shadow-2xl">
              <img
                src={apreciacaoPoster}
                alt="Cartaz de divulgação do evento Apreciação Musical: A beleza da Forma Musical, no dia 13 de fevereiro às 19 horas, na Nova Acrópole Pampulha, com entrada gratuita"
                className="w-full h-auto rounded-[10px_0_10px_10px] object-cover block"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setExpandedPoster({
                    src: apreciacaoPoster,
                    title: 'Apreciação Musical — A beleza da Forma Musical',
                    alt: 'Cartaz ampliado do evento Apreciação Musical: A beleza da Forma Musical',
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#086357] dark:text-[#5eead4] hover:text-[#009485] dark:hover:text-[#99f6e4] transition-colors cursor-pointer"
              >
                <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ampliar cartaz de divulgação</span>
              </button>
            </div>
          </div>

          {/* Informações do Evento */}
          <div className="space-y-5">
            <div className="space-y-2.5">
              <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#086357]/10 dark:bg-[#086357]/30 border border-[#086357]/20 dark:border-[#5eead4]/25 text-[#086357] dark:text-[#5eead4] text-[11px] font-bold uppercase tracking-[0.18em]">
                <Sparkles
                  className="w-3.5 h-3.5 text-[#c97800] dark:text-[#fbbf24]"
                  aria-hidden="true"
                />
                <span>1º Encontro &bull; Sede Pampulha</span>
              </p>

              <h3
                id="musica-apreciacao-heading"
                className="font-editorial text-2xl sm:text-4xl font-bold text-[#086357] dark:text-[#5eead4]"
              >
                Apreciação Musical
              </h3>

              <p className="text-lg font-semibold italic text-[#c97800] dark:text-[#fbbf24]">
                A beleza da Forma Musical
              </p>
            </div>

            <div className="space-y-3 text-sm sm:text-base text-[#14261c] dark:text-slate-300 leading-relaxed">
              <p>
                Um encontro aberto para{' '}
                <strong>compreender a arquitetura invisível da música</strong>,
                investigando como ritmo, harmonia, melodia e estrutura dialogam
                para despertar beleza e significado.
              </p>
              <p>
                A atividade acontece na própria sede da{' '}
                <strong>Nova Acrópole Pampulha</strong> com{' '}
                <strong>entrada gratuita</strong>, preparando o olhar e a escuta
                para apreciar obras sinfônicas com maior profundidade antes da
                ida à Sala Minas Gerais.
              </p>
            </div>

            <dl className="p-5 sm:p-6 rounded-[10px_0_10px_10px] bg-white dark:bg-slate-900 border border-[#086357]/15 dark:border-slate-800 divide-y divide-stone-200 dark:divide-slate-800 text-sm shadow-sm">
              <div className="pb-3 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#086357] dark:text-[#5eead4] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Data</span>
                </dt>
                <dd className="font-semibold text-[#14261c] dark:text-white">
                  13 de Fevereiro, 19 horas
                </dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#086357] dark:text-[#5eead4] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Local</span>
                </dt>
                <dd className="text-[#14261c] dark:text-slate-200">
                  <strong>Nova Acrópole Pampulha</strong>
                  <span className="block text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    JL Mall, Rua Castelo da Beira, 299, loja 23 &bull; Bairro
                    Castelo, Belo Horizonte
                  </span>
                </dd>
              </div>

              <div className="pt-3 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#086357] dark:text-[#5eead4] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Entrada</span>
                </dt>
                <dd className="font-semibold text-[#c97800] dark:text-[#fbbf24]">
                  Entrada gratuita
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Seção 2: Imersão Musical */}
      <section
        id="musica-imersao"
        aria-labelledby="musica-imersao-heading"
        className="py-14 sm:py-16 px-5 sm:px-8 bg-[#d8d9db] dark:bg-slate-900 transition-colors"
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-12 items-center">
          {/* Informações da Imersão Musical */}
          <div className="space-y-5 order-2 lg:order-1">
            <div className="space-y-2.5">
              <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f39300]/15 border border-[#f39300]/45 text-[#9a5b00] dark:text-[#fcd34d] text-[11px] font-bold uppercase tracking-[0.18em]">
                <Music className="w-3.5 h-3.5" aria-hidden="true" />
                <span>2º Encontro &bull; Concerto Sinfônico</span>
              </p>

              <h3
                id="musica-imersao-heading"
                className="font-editorial text-2xl sm:text-4xl font-bold text-[#086357] dark:text-[#5eead4]"
              >
                Imersão Musical
              </h3>

              <p className="text-lg font-semibold italic text-[#c97800] dark:text-[#fbbf24]">
                A beleza da Forma Musical &bull; Orquestra Filarmônica de Minas
                Gerais
              </p>
            </div>

            <div className="space-y-3 text-sm sm:text-base text-[#14261c] dark:text-slate-300 leading-relaxed">
              <p>
                Após a noite de apreciação na sede, a{' '}
                <strong>Imersão Musical</strong> propõe uma vivência presencial
                na <strong>Sala Minas Gerais</strong> em concerto da{' '}
                <strong>Orquestra Filarmônica de Minas Gerais</strong>.
              </p>
              <p>
                Com regência de <strong>Fabio Mechetti</strong> e participação
                de <strong>Estefan Iatcekiw</strong> ao piano, a apresentação
                conecta os elementos estudados à força expressiva da música ao
                vivo, em obras de C. Assad, Liszt e Beethoven.
              </p>
            </div>

            <dl className="p-5 sm:p-6 rounded-[10px_0_10px_10px] bg-white/85 dark:bg-slate-800/80 border border-[#086357]/15 dark:border-slate-700 divide-y divide-stone-200 dark:divide-slate-700 text-sm shadow-sm">
              <div className="pb-3 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#086357] dark:text-[#5eead4] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Data</span>
                </dt>
                <dd className="font-semibold text-[#14261c] dark:text-white">
                  19 de fevereiro de 2027 | Sexta-feira, 20h
                </dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#086357] dark:text-[#5eead4] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Local</span>
                </dt>
                <dd className="font-semibold text-[#14261c] dark:text-slate-100">
                  Sala Minas Gerais
                </dd>
              </div>

              <div className="py-3 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#086357] dark:text-[#5eead4] flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Link</span>
                </dt>
                <dd>
                  <a
                    href={FILARMONICA_EVENT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Página oficial do concerto na Orquestra Filarmônica de Minas Gerais"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#086357] dark:text-[#5eead4] hover:text-[#009485] dark:hover:text-[#99f6e4] underline underline-offset-4 break-all transition-colors"
                  >
                    <span>
                      filarmonica.art.br/event/o-comeco-de-uma-grande-temporada
                    </span>
                    <ExternalLink
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                </dd>
              </div>

              <div className="pt-3 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-3">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#086357] dark:text-[#5eead4] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Artistas</span>
                </dt>
                <dd className="text-[#14261c] dark:text-slate-200 space-y-1">
                  <div>
                    <strong>Fabio Mechetti</strong>{' '}
                    <span className="italic text-slate-600 dark:text-slate-400">
                      | regente
                    </span>
                  </div>
                  <div>
                    <strong>Estefan Iatcekiw</strong>{' '}
                    <span className="italic text-slate-600 dark:text-slate-400">
                      | piano
                    </span>
                  </div>
                </dd>
              </div>
            </dl>
          </div>

          {/* Cartaz de Divulgação: Imersão Musical */}
          <div className="space-y-3 order-1 lg:order-2">
            <div className="p-2.5 sm:p-3 rounded-[18px_0_18px_18px] bg-gradient-to-br from-[#086357] via-[#05423a] to-[#14261c] border border-[#f39300]/45 shadow-2xl">
              <img
                src={imersaoPoster}
                alt="Cartaz de divulgação do evento Imersão Musical: A beleza da Forma Musical com a Orquestra Filarmônica de Minas Gerais, dia 19 de fevereiro de 2027, sexta-feira às 20h, na Sala Minas Gerais"
                className="w-full h-auto rounded-[10px_0_10px_10px] object-cover block"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setExpandedPoster({
                    src: imersaoPoster,
                    title:
                      'Imersão Musical — Orquestra Filarmônica de Minas Gerais',
                    alt: 'Cartaz ampliado do evento Imersão Musical com a Orquestra Filarmônica de Minas Gerais',
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#086357] dark:text-[#5eead4] hover:text-[#009485] dark:hover:text-[#99f6e4] transition-colors cursor-pointer"
              >
                <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ampliar cartaz de divulgação</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Seção 3: Repertório da Imersão Musical */}
      <section
        id="musica-repertorio"
        aria-labelledby="musica-repertorio-heading"
        className="py-14 sm:py-16 px-5 sm:px-8 bg-white dark:bg-slate-950 transition-colors"
      >
        <div className="max-w-5xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-10 space-y-3">
            <h3
              id="musica-repertorio-heading"
              className="text-2xl sm:text-3xl font-bold text-[#086357] dark:text-[#5eead4]"
            >
              Repertório do Concerto
            </h3>
            <p className="text-sm sm:text-base text-[#4e5652] dark:text-slate-300 leading-relaxed">
              Obras interpretadas pela Orquestra Filarmônica de Minas Gerais na
              noite de Imersão Musical em 19 de fevereiro de 2027.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REPERTOIRE_WORKS.map((work) => (
              <article
                key={work.composer}
                className={`p-6 sm:p-7 rounded-[10px] border-t-4 ${work.borderClass} transition-all hover:-translate-y-0.5 ${
                  work.featured
                    ? 'bg-[#f5f6f7] dark:bg-slate-800 shadow-lg border-x border-b border-stone-200/70 dark:border-slate-700'
                    : 'bg-[#f5f6f7]/70 dark:bg-slate-900 border-x border-b border-stone-200/60 dark:border-slate-800 hover:bg-[#f5f6f7] dark:hover:bg-slate-800'
                }`}
              >
                <p className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${work.titleClass}`}>
                  {work.composer}
                </p>
                <h4 className="text-lg font-bold text-[#14261c] dark:text-white mb-3 leading-snug">
                  {work.title}
                </h4>
                <p className="text-sm text-[#4e5652] dark:text-slate-300 leading-relaxed">
                  {work.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Seção 4: Resumo da Agenda Musical */}
      <section
        id="musica-agenda"
        className="relative pt-20 pb-16 px-5 sm:px-8 text-white"
        style={{
          background: 'linear-gradient(155deg, #086357 0%, #00453d 100%)',
        }}
      >
        {/* Divisor orgânico superior */}
        <div
          className="absolute left-0 top-[-1px] w-full overflow-hidden leading-none pointer-events-none"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 2600 131.1"
            preserveAspectRatio="none"
            className="block w-[calc(100%+1.3px)] h-8 sm:h-10 fill-white dark:fill-slate-950"
          >
            <path d="M0 0L2600 0 2600 69.1 0 0z" />
            <path opacity="0.5" d="M0 0L2600 0 2600 69.1 0 69.1z" />
            <path opacity="0.25" d="M2600 0L0 0 0 130.1 2600 69.1z" />
          </svg>
        </div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-12 items-center">
          <div>
            <p className="text-xl sm:text-2xl font-semibold italic text-[#f39300] mb-1.5">
              A beleza da Forma Musical
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Resumo dos Dois Encontros
            </h3>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Reserve as duas datas na sua agenda e acompanhe a programação
              cultural da Nova Acrópole Pampulha.
            </p>

            <dl className="mt-7 border-t border-white/25 divide-y divide-white/25 text-sm">
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#f39300] self-center">
                  Apreciação Musical
                </dt>
                <dd className="text-white leading-relaxed">
                  <strong>13 de Fevereiro, 19 horas</strong> &bull; Nova
                  Acrópole Pampulha (Entrada gratuita)
                </dd>
              </div>
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#f39300] self-center">
                  Imersão Musical
                </dt>
                <dd className="text-white leading-relaxed">
                  <strong>19 de fevereiro de 2027, Sexta-feira, 20h</strong>{' '}
                  &bull; Sala Minas Gerais (Orquestra Filarmônica de Minas
                  Gerais)
                </dd>
              </div>
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-1 sm:gap-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#f39300] self-start pt-0.5">
                  Sede Pampulha
                </dt>
                <dd className="text-white leading-relaxed">
                  JL Mall, Rua Castelo da Beira, 299, loja 23 &bull; Bairro
                  Castelo, Belo Horizonte
                </dd>
              </div>
            </dl>
          </div>

          <div className="p-7 sm:p-9 rounded-[18px_0_18px_18px] bg-[#00342e]/80 border border-white/20 shadow-2xl space-y-5 text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f39300]/15 border border-[#f39300]/40 text-[#fcd34d] text-[11px] font-bold uppercase tracking-[0.16em]">
              <Music className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cultura &amp; Filosofia</span>
            </span>

            <div className="space-y-2.5">
              <h4 className="font-editorial text-2xl sm:text-3xl font-bold text-white leading-tight">
                Participe da Programação
              </h4>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                Venha compreender a arquitetura invisível da música na Sede
                Pampulha e acompanhar a Imersão Musical na Sala Minas Gerais.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center justify-center gap-2.5 w-full px-6 py-4 rounded-[10px_0_10px_10px] bg-[#f39300] hover:bg-[#fbbf24] text-[#14261c] text-xs sm:text-sm font-bold uppercase tracking-[1.8px] shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Voltar ao Diário da Pampulha</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Modal para ampliar cartaz de divulgação */}
      {expandedPoster && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={expandedPoster.title}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setExpandedPoster(null)}
        >
          <div
            className="relative max-w-2xl w-full max-h-[90vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setExpandedPoster(null)}
              aria-label="Fechar cartaz ampliado"
              className="self-end inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Fechar</span>
            </button>

            <img
              src={expandedPoster.src}
              alt={expandedPoster.alt}
              className="max-h-[80vh] w-auto rounded-2xl shadow-2xl border border-white/15 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
