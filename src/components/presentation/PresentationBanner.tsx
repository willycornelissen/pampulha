import React from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronUp,
  MapPin,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { PresentationConfig } from '../../types/presentation';
import { HeroGeometryCanvas } from './HeroGeometryCanvas';

interface PresentationBannerProps {
  config: PresentationConfig;
  onOpenPresentation: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const PresentationBanner: React.FC<PresentationBannerProps> = ({
  config,
  onOpenPresentation,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  if (!config.isActive) return null;

  if (isCollapsed) {
    return (
      <section
        aria-label="Destaque sazonal recolhido: Aula de Apresentação"
        className="rounded-2xl bg-[#086357] text-white border border-[#f39300]/50 px-4 py-3 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all"
      >
        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#f39300] text-[#14261c] font-bold text-[11px] uppercase tracking-wider">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            Edição Especial
          </span>
          <span className="font-editorial font-bold text-white">
            {config.courseTitle}
          </span>
          <span className="text-white/80 hidden md:inline">&bull;</span>
          <span className="text-white/90 text-xs">{config.dateLabel}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPresentation}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[8px_0_8px_8px] bg-[#f39300] hover:bg-[#fbbf24] text-[#14261c] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <span>{config.ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-expanded="false"
              aria-label="Expandir destaque da aula de apresentação"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Expandir</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="seasonal-presentation-heading"
      className="relative overflow-hidden rounded-2xl border border-[#f39300]/50 shadow-xl text-white"
      style={{
        background:
          'radial-gradient(circle at 80% 45%, #0a786a 0%, #086357 58%, #05423a 100%)',
      }}
    >
      <HeroGeometryCanvas
        centerXFactor={0.82}
        centerYFactor={0.5}
        radiusFactor={0.46}
      />

      {/* Fio editorial superior dourado */}
      <div
        className="h-1 w-full bg-gradient-to-r from-[#f39300] via-[#fbbf24] to-[#009485]"
        aria-hidden="true"
      />

      <div className="relative z-10 p-5 sm:p-7 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3.5 max-w-2xl">
          {/* Selo e Data */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#f39300] text-[#14261c] shadow-sm">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {config.eyebrow}
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/12 text-white border border-white/20 backdrop-blur-xs">
              <Calendar className="w-3.5 h-3.5 text-[#fcd34d]" aria-hidden="true" />
              <span>{config.dateLabel}</span>
            </span>
          </div>

          {/* Título editorial e chamada */}
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-semibold uppercase tracking-widest text-[#fcd34d]">
              {config.bannerHeadline}
            </p>
            <h2
              id="seasonal-presentation-heading"
              className="font-editorial text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight"
            >
              {config.courseTitle}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-white/90 leading-relaxed">
            {config.description}
          </p>

          {/* Metadados do encontro */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-white/85">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#fcd34d] shrink-0" aria-hidden="true" />
              <span>
                {config.locationName} &bull; {config.formatLabel}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ticket className="w-3.5 h-3.5 text-[#fcd34d] shrink-0" aria-hidden="true" />
              <span>{config.investmentLabel}</span>
            </span>
          </div>
        </div>

        {/* Coluna de ação */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenPresentation}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[10px_0_10px_10px] border-2 border-white bg-[#f39300] hover:bg-white text-[#14261c] hover:text-[#086357] text-xs sm:text-sm font-bold uppercase tracking-widest shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <span>{config.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-expanded="true"
              aria-label="Minimizar destaque da aula de apresentação"
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
              <span>Minimizar destaque</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
