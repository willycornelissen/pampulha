import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  CheckCircle2,
  Film,
  Loader2,
  Pause,
  Play,
} from 'lucide-react';
import {
  PresentationConfig,
  RegistrationSubmitResult,
} from '../../types/presentation';
import { HeroGeometryCanvas } from './HeroGeometryCanvas';

interface SyllabusTab {
  id: string;
  label: string;
  title: string;
  description: string;
  topics: string[];
}

const SYLLABUS_TABS: SyllabusTab[] = [
  {
    id: 'etica',
    label: 'Ética e valores humanos',
    title: 'Potencializar a ética e os valores humanos',
    description:
      'O autoconhecimento é o primeiro passo rumo à própria transformação e à gestão afetiva mais sábia na convivência com os demais e com o entorno.',
    topics: [
      'Filosofia Natural: filosofia ativa como modo de vida e valores humanos',
      'O Ser Humano e o Cosmos: constituição humana e teoria do Dharma e Karma na Índia',
      'Sabedoria da Índia e do Tibete: simbolismo do Bhagavad Gîta e A Voz do Silêncio',
      'Filosofia Budista e China: superação das crises e a ética coletiva em Confúcio',
    ],
  },
  {
    id: 'sociabilidade',
    label: 'Relações humanas',
    title: 'Para melhorar as relações humanas',
    description:
      'A sociedade e os relacionamentos harmônicos resultam de indivíduos conscientes e ativos, superando a ignorância, o preconceito e o medo.',
    topics: [
      'O Desafio de Viver na Sociedade: convivência, educação e protagonismo cidadão',
      'Grécia Clássica e Neoplatonismo: Platão (mito da caverna), Aristóteles (felicidade) e Plotino',
      'Egito Antigo: a regra de Maat e a justiça como impulso coletivo',
      'Roma e os Estoicos: cidadãos do mundo com Sêneca, Epíteto e Marco Aurélio',
    ],
  },
  {
    id: 'historia',
    label: 'Construir o futuro',
    title: 'Para construir o futuro',
    description:
      'Encontrar o sentido da vida começa com o exercício da força de vontade, do amor e do serviço ao próximo, praticando virtudes humanas no cotidiano.',
    topics: [
      'Filosofia da História: a experiência como motor do futuro e suas fontes',
      'História e Mitologia: realidade psicológica dos mitos e propriedade dos símbolos',
      'Os Ciclos da História: o movimento da humanidade e a roda da história',
      'Liberdade e Destino: a teoria histórica de Cícero, arquétipos e evolução humana',
    ],
  },
  {
    id: 'pratica',
    label: 'Exercícios práticos',
    title: 'Exercícios práticos',
    description:
      'O curso se desenvolve por meio de aulas expositivas e práticas, com exercícios propostos para refletir e aplicar na vivência diária.',
    topics: [
      'Desenvolvimento da consciência, da atenção e da concentração',
      'Treinamento da memória, inteligência e imaginação',
      'Formação de hábitos conscientes e fortalecimento da vontade',
    ],
  },
];

const PILLARS = [
  {
    title: 'Governar-se com sabedoria',
    description:
      'Desenvolve a capacidade de conciliar sentimento, pensamento e ação, pensar por si mesmo e decidir livremente com base em valores humanos essenciais.',
    borderClass: 'border-t-[#3e4095]',
    titleClass: 'text-[#3e4095] dark:text-[#818cf8]',
    featured: false,
  },
  {
    title: 'Oriente e Ocidente na prática',
    description:
      'Aulas expositivas e práticas com exercícios para desenvolver consciência, atenção, concentração, memória, hábitos, imaginação e vontade.',
    borderClass: 'border-t-[#f39300]',
    titleClass: 'text-[#c97800] dark:text-[#fbbf24]',
    featured: true,
  },
  {
    title: 'Vivência e aprofundamento',
    description:
      'Mesmo programa realizado nas sedes da Nova Acrópole em todo o mundo, com oportunidades de oficinas, trabalhos voluntários e cursos de aprofundamento.',
    borderClass: 'border-t-[#ed3238]',
    titleClass: 'text-[#ed3238] dark:text-[#fca5a5]',
    featured: false,
  },
];

interface PresentationLandingPageProps {
  config: PresentationConfig;
  onBack: () => void;
  onSubmitRegistration: (data: {
    name: string;
    email: string;
    whatsapp: string;
    eventDateLabel: string;
  }) => Promise<RegistrationSubmitResult>;
}

export const PresentationLandingPage: React.FC<PresentationLandingPageProps> = ({
  config,
  onBack,
  onSubmitRegistration,
}) => {
  const [activeSyllabusId, setActiveSyllabusId] = useState<string>(
    SYLLABUS_TABS[0]!.id
  );
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    email: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedWhatsapp = whatsapp.trim();

    if (
      !trimmedName ||
      !trimmedEmail ||
      !trimmedEmail.includes('@') ||
      !trimmedWhatsapp
    ) {
      setFormError(
        'Preencha nome, e-mail válido e WhatsApp para concluir a inscrição.'
      );
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      await onSubmitRegistration({
        name: trimmedName,
        email: trimmedEmail,
        whatsapp: trimmedWhatsapp,
        eventDateLabel: config.dateLabel,
      });
      setSubmittedInfo({ name: trimmedName, email: trimmedEmail });
    } catch (err: any) {
      setFormError(
        err?.message || 'Não foi possível concluir a inscrição. Tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setName('');
    setEmail('');
    setWhatsapp('');
    setFormError(null);
    setSubmittedInfo(null);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleVideo = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (videoEl.paused || videoEl.ended) {
      try {
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            setIsVideoPlaying(false);
          });
        }
      } catch {
        setIsVideoPlaying(false);
      }
    } else if (typeof videoEl.pause === 'function') {
      videoEl.pause();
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
          aria-label="Seções da Aula de Apresentação"
          className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => scrollToSection('lp-video')}
            className="text-white/90 hover:text-[#fcd34d] transition-colors cursor-pointer"
          >
            Convite
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('lp-proposta')}
            className="text-white/90 hover:text-[#fcd34d] transition-colors cursor-pointer"
          >
            O curso
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('lp-programa')}
            className="text-white/90 hover:text-[#fcd34d] transition-colors cursor-pointer"
          >
            Programa
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('lp-inscricao')}
            className="px-3 py-1 rounded-[8px_0_8px_8px] border border-white/60 hover:bg-white hover:text-[#086357] transition-colors cursor-pointer font-semibold"
          >
            Aula de Apresentação
          </button>
        </nav>
      </div>

      {/* Hero com Geometria Sutil e Shape Divider */}
      <section
        id="lp-inicio"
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

        <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#f39300]">
            Curso de Filosofia &bull; Nova Acrópole
          </p>
          <h2 className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            {config.courseTitle}
          </h2>
          <p className="mt-5 mb-8 text-base sm:text-lg text-white/85 max-w-xl leading-relaxed">
            {config.description}
          </p>

          <button
            type="button"
            onClick={() => scrollToSection('lp-inscricao')}
            className="inline-flex items-center justify-center px-8 py-4 rounded-[10px_0_10px_10px] border-2 border-white text-white hover:bg-[#d8d9db] hover:text-[#086357] text-xs font-bold uppercase tracking-[2px] transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            {config.ctaLabel}
          </button>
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

      {/* Seção: Vídeo de Apresentação da Aula de Apresentação */}
      <section
        id="lp-video"
        aria-labelledby="lp-video-heading"
        className="py-12 sm:py-16 px-5 sm:px-8 bg-[#f5f6f7] dark:bg-slate-950 transition-colors"
      >
        <div className="max-w-4xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-8 space-y-2.5">
            <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#086357]/10 dark:bg-[#086357]/30 border border-[#086357]/20 dark:border-[#5eead4]/25 text-[#086357] dark:text-[#5eead4] text-[11px] font-bold uppercase tracking-[0.18em] tabular-nums">
              <Film className="w-3.5 h-3.5 text-[#c97800] dark:text-[#fbbf24]" aria-hidden="true" />
              <span>Convite em vídeo &bull; 48 segundos</span>
            </p>
            <h3
              id="lp-video-heading"
              className="font-editorial text-2xl sm:text-3xl font-bold text-[#086357] dark:text-[#5eead4] text-balance"
            >
              Assista ao convite para a Aula de Apresentação
            </h3>
            <p className="text-sm sm:text-base text-[#4e5652] dark:text-slate-300 leading-relaxed text-pretty">
              Do piloto automático do dia a dia à Filosofia para Viver em 3 passos:
              conhecer a si mesmo, conviver com harmonia e agir com coragem.
            </p>
          </div>

          <div className="p-2 sm:p-3 rounded-[18px_0_18px_18px] bg-gradient-to-br from-[#086357] via-[#05423a] to-[#14261c] border border-[#f39300]/45 shadow-2xl">
            <div className="relative aspect-video overflow-hidden rounded-[10px_0_10px_10px] bg-[#0b1116] ring-1 ring-white/10">
              <video
                ref={videoRef}
                controls
                playsInline
                preload="metadata"
                poster="./video-aula-aberta-poster.jpg"
                aria-label="Vídeo de apresentação da Aula de Apresentação Filosofia para Viver"
                onPlay={() => setIsVideoPlaying(true)}
                onPause={() => setIsVideoPlaying(false)}
                onEnded={() => setIsVideoPlaying(false)}
                className="w-full h-full object-cover"
              >
                <source src="./video-aula-aberta.mp4" type="video/mp4" />
                Seu navegador não suporta a reprodução de vídeo HTML5.
              </video>
            </div>

            <div className="px-2 sm:px-3 pt-3 pb-1 flex flex-wrap items-center justify-between gap-3 text-white">
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/85">
                <span className="font-semibold text-[#fcd34d]">
                  {config.courseTitle}
                </span>
                <span aria-hidden="true" className="text-white/40">
                  &bull;
                </span>
                <span>{config.locationName}</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium tabular-nums text-white/90">
                  0:48
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleVideo}
                  className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-[8px_0_8px_8px] bg-[#f39300] hover:bg-[#fbbf24] text-[#14261c] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {isVideoPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pausar vídeo</span>
                    </>
                  ) : (
                    <>
                      <Play
                        className="w-3.5 h-3.5 translate-x-[0.5px]"
                        aria-hidden="true"
                      />
                      <span>Assistir vídeo</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('lp-inscricao')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-[8px_0_8px_8px] border border-white/35 hover:bg-white/10 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Garantir minha vaga</span>
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção: Proposta e 3 Pilares */}
      <section
        id="lp-proposta"
        className="py-14 sm:py-16 px-5 sm:px-8 bg-[#d8d9db] dark:bg-slate-900 transition-colors"
      >
        <div className="max-w-5xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-10 space-y-3">
            <h3 className="text-2xl sm:text-3xl font-bold text-[#086357] dark:text-[#5eead4]">
              Por que estudar Filosofia para Viver
            </h3>
            <p className="text-sm sm:text-base text-[#14261c] dark:text-slate-300 leading-relaxed">
              O programa de estudos voltado a adultos abarca os mais importantes
              sistemas de pensamento do Oriente e do Ocidente, com enfoque
              prático e aberto a todas as pessoas, independentemente de formação
              prévia.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((pillar) => (
              <article
                key={pillar.title}
                className={`p-6 sm:p-7 rounded-[10px] border-t-4 ${pillar.borderClass} transition-all hover:-translate-y-0.5 ${
                  pillar.featured
                    ? 'bg-white dark:bg-slate-800 shadow-lg'
                    : 'bg-white/60 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                <h4 className={`text-xl font-semibold mb-3 ${pillar.titleClass}`}>
                  {pillar.title}
                </h4>
                <p className="text-sm text-[#14261c] dark:text-slate-300 leading-relaxed">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Seção: Programa Interativo em Abas */}
      <section
        id="lp-programa"
        className="py-14 sm:py-16 px-5 sm:px-8 bg-white dark:bg-slate-950 transition-colors"
      >
        <div className="max-w-5xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-10 space-y-3">
            <h3 className="text-2xl sm:text-3xl font-bold text-[#086357] dark:text-[#5eead4]">
              Conheça alguns temas do programa
            </h3>
            <p className="text-sm sm:text-base text-[#4e5652] dark:text-slate-300 leading-relaxed">
              O curso aprofunda o autoconhecimento, qualifica as relações humanas
              e promove a reflexão sobre o sentido da existência.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[minmax(220px,300px)_1fr] gap-8 items-start">
            <div
              className="flex flex-col border-t border-[#086357]/15 dark:border-slate-800"
              role="tablist"
              aria-label="Temas do curso"
            >
              {SYLLABUS_TABS.map((tab) => {
                const isSelected = tab.id === activeSyllabusId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`lp-tab-${tab.id}`}
                    aria-selected={isSelected}
                    aria-controls={`lp-panel-${tab.id}`}
                    onClick={() => setActiveSyllabusId(tab.id)}
                    className={`w-full px-4 py-4 text-left text-sm sm:text-base font-semibold border-b border-[#086357]/15 dark:border-slate-800 border-l-4 transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-[#086357] dark:text-[#5eead4] border-l-[#086357] dark:border-l-[#5eead4] bg-[#f4f6f6] dark:bg-slate-900'
                        : 'text-[#4e5652] dark:text-slate-400 border-l-transparent hover:text-[#009485] dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="p-6 sm:p-8 bg-[#f5f6f7] dark:bg-slate-900 border border-[#086357]/15 dark:border-slate-800 rounded-[10px_0_10px_10px]">
              {SYLLABUS_TABS.map((tab) => {
                const isSelected = tab.id === activeSyllabusId;
                return (
                  <div
                    key={tab.id}
                    role="tabpanel"
                    id={`lp-panel-${tab.id}`}
                    aria-labelledby={`lp-tab-${tab.id}`}
                    hidden={!isSelected}
                  >
                    <h4 className="text-xl sm:text-2xl font-semibold text-[#086357] dark:text-[#5eead4] mb-3">
                      {tab.title}
                    </h4>
                    <p className="text-sm sm:text-base text-[#4e5652] dark:text-slate-300 mb-5 leading-relaxed">
                      {tab.description}
                    </p>
                    <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-[#14261c] dark:text-slate-200">
                      {tab.topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Seção: Detalhes do Evento e Formulário de Inscrição */}
      <section
        id="lp-inscricao"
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

        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
          {/* Detalhes do Encontro */}
          <div>
            <p className="text-xl sm:text-2xl font-semibold italic text-[#f39300] mb-1.5">
              {config.courseTitle}
            </p>
            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              {config.bannerHeadline}
            </h3>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Encontro presencial aberto a todas as pessoas, independentemente
              de formação prévia. Reserve seu lugar gratuitamente.
            </p>

            <dl className="mt-7 border-t border-white/25 divide-y divide-white/25 text-sm">
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#f39300] self-center">
                  Quando
                </dt>
                <dd className="text-white">{config.dateLabel}</dd>
              </div>
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#f39300] self-center">
                  Formato
                </dt>
                <dd className="text-white">{config.formatLabel}</dd>
              </div>
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#f39300] self-start pt-0.5">
                  Local
                </dt>
                <dd className="text-white leading-relaxed">
                  <strong>{config.locationName}</strong>
                  <br />
                  {config.locationAddress}
                </dd>
              </div>
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-4">
                <dt className="text-xs font-bold uppercase tracking-wider text-[#f39300] self-center">
                  Investimento
                </dt>
                <dd className="text-white">{config.investmentLabel}</dd>
              </div>
            </dl>
          </div>

          {/* Formulário de Inscrição */}
          <div className="p-6 sm:p-8 rounded-xl bg-[#00342e]/75 border border-white/25 shadow-xl">
            {submittedInfo ? (
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-[#f39300]">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  <h4 className="text-2xl font-bold">Vaga confirmada</h4>
                </div>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                  {submittedInfo.name}, sua participação presencial na{' '}
                  {config.locationName} ({config.dateLabel}) está reservada.
                  Registramos seu e-mail ({submittedInfo.email}) para envio das
                  orientações do encontro.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="text-xs font-bold uppercase tracking-widest text-white underline underline-offset-4 hover:text-[#fcd34d] cursor-pointer"
                  >
                    Fazer outra inscrição
                  </button>
                  <button
                    type="button"
                    onClick={onBack}
                    className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Voltar ao Diário da Pampulha
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-nome"
                    className="text-xs sm:text-sm font-semibold text-white"
                  >
                    Nome completo
                  </label>
                  <input
                    id="reg-nome"
                    name="nome"
                    type="text"
                    placeholder="Seu nome"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-lg bg-white text-[#14261c] placeholder:text-[#4e5652]/70 border-2 border-transparent focus:border-[#f39300] focus:outline-none text-sm sm:text-base"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-email"
                    className="text-xs sm:text-sm font-semibold text-white"
                  >
                    E-mail
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    placeholder="voce@exemplo.com"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-lg bg-white text-[#14261c] placeholder:text-[#4e5652]/70 border-2 border-transparent focus:border-[#f39300] focus:outline-none text-sm sm:text-base"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reg-whatsapp"
                    className="text-xs sm:text-sm font-semibold text-white"
                  >
                    WhatsApp
                  </label>
                  <input
                    id="reg-whatsapp"
                    name="whatsapp"
                    type="tel"
                    placeholder="(31) 99999-9999"
                    required
                    autoComplete="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-lg bg-white text-[#14261c] placeholder:text-[#4e5652]/70 border-2 border-transparent focus:border-[#f39300] focus:outline-none text-sm sm:text-base"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs sm:text-sm text-[#fed7aa]">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 inline-flex items-center justify-center gap-2 w-full px-6 py-4 rounded-[10px_0_10px_10px] border-2 border-white text-white hover:bg-[#d8d9db] hover:text-[#086357] disabled:opacity-60 text-xs font-bold uppercase tracking-[2px] transition-colors cursor-pointer"
                >
                  {isSubmitting && (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  )}
                  <span>
                    {isSubmitting
                      ? 'Confirmando...'
                      : 'Confirmar inscrição gratuita'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
