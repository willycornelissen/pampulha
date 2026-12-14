import React from 'react';
import { Link2 } from 'lucide-react';
import { CURATED_LINKS, CuratedLink } from '../../data/curatedLinks';
import { LinkCard } from './LinkCard';

interface LinksViewProps {
  links?: CuratedLink[];
}

export const LinksView: React.FC<LinksViewProps> = ({
  links = CURATED_LINKS,
}) => {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#086357]/10 dark:bg-[#086357]/30 text-[#086357] dark:text-[#5eead4] border border-[#086357]/20 dark:border-[#086357]/50">
          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
          Seleção &bull; Sede Pampulha
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Links
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          Confira projetos, ferramentas e referências selecionados pela Nova Acrópole Pampulha para apoiar seus estudos e práticas filosóficas.
        </p>
      </div>

      {links.length === 0 ? (
        <div className="text-center py-16 px-6 bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <Link2
              className="w-6 h-6 text-slate-500 dark:text-slate-400"
              aria-hidden="true"
            />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Nenhum link cadastrado
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
            Em breve novos links e referências selecionadas pela Nova Acrópole Pampulha estarão disponíveis aqui.
          </p>
        </div>
      ) : (
        <section
          aria-label="Links selecionados da Nova Acrópole Pampulha"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {links.map((item) => (
            <LinkCard key={item.id} link={item} />
          ))}
        </section>
      )}
    </div>
  );
};
