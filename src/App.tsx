import React, { useState, useEffect } from 'react';
import {
  Calendar,
  CalendarDays,
  Newspaper,
  Lock,
  Sparkles,
  MapPin,
  Link2,
} from 'lucide-react';
import { PampulhaEvent, EventFilterOptions } from './types/event';
import { NewsItem } from './types/news';
import { AuthUser } from './types/auth';
import {
  PresentationConfig,
  PresentationRegistration,
} from './types/presentation';
import {
  getEvents,
  saveEvent,
  deleteEvent,
  filterEvents,
} from './services/eventsService';
import {
  getNews,
  saveNews,
  deleteNews,
} from './services/newsService';
import {
  DEFAULT_PRESENTATION_CONFIG,
  getPresentationConfig,
  savePresentationConfig,
  getRegistrations,
  deleteRegistration,
} from './services/presentationService';
import {
  ANNUAL_CALENDAR_MONTHS,
  AnnualCalendarMonth,
} from './data/annualCalendar';
import {
  getAnnualCalendar,
  saveAnnualCalendar,
} from './services/annualCalendarService';
import { CURATED_LINKS, CuratedLink } from './data/curatedLinks';
import {
  getCuratedLinks,
  saveCuratedLinks,
} from './services/linksService';
import {
  getCurrentUser,
  logoutUser,
  subscribeToAuthChanges,
} from './services/authService';
import { isFirebaseConfigured } from './services/firebase';
import { EventFilters } from './components/calendar/EventFilters';
import { EventList } from './components/calendar/EventList';
import { AnnualCalendarView } from './components/calendar/AnnualCalendarView';
import { NewsList } from './components/news/NewsList';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminLoginModal } from './components/admin/AdminLoginModal';
import { ThemeToggle } from './components/common/ThemeToggle';
import { DiarioMasthead } from './components/common/DiarioMasthead';
import { PresentationBanner } from './components/presentation/PresentationBanner';
import { PresentationLandingPage } from './components/presentation/PresentationLandingPage';
import { MusicLandingPage } from './components/music/MusicLandingPage';
import { LinksView } from './components/links/LinksView';
import { useTheme } from './hooks/useTheme';

type ActiveTab = 'calendar' | 'news' | 'annual-calendar' | 'links' | 'presentation' | 'music' | 'admin';

const getTabFromLocation = (): ActiveTab => {
  if (typeof window !== 'undefined') {
    const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const hash = window.location.hash.toLowerCase();
    if (path === '/novaturma' || hash === '#novaturma') {
      return 'presentation';
    }
    if (path === '/musica' || hash === '#musica') {
      return 'music';
    }
    if (path === '/links' || hash === '#links') {
      return 'links';
    }
  }
  return 'calendar';
};

const getPathForTab = (tab: ActiveTab): string => {
  if (tab === 'presentation') return '/novaturma';
  if (tab === 'music') return '/musica';
  if (tab === 'links') return '/links';
  return '/';
};

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<ActiveTab>(getTabFromLocation);
  const [events, setEvents] = useState<PampulhaEvent[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [annualCalendarMonths, setAnnualCalendarMonths] = useState<AnnualCalendarMonth[]>(
    ANNUAL_CALENDAR_MONTHS
  );
  const [curatedLinks, setCuratedLinks] = useState<CuratedLink[]>(CURATED_LINKS);
  const [presentationConfig, setPresentationConfig] = useState<PresentationConfig>(
    DEFAULT_PRESENTATION_CONFIG
  );
  const [registrations, setRegistrations] = useState<PresentationRegistration[]>([]);
  const [isBannerCollapsed, setIsBannerCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(getCurrentUser());
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Filtros de eventos
  const [eventFilters, setEventFilters] = useState<EventFilterOptions>({
    type: 'todos',
    onlyUpcoming: false,
    searchQuery: '',
  });

  const isConnectedToFirebase = isFirebaseConfigured();

  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedEvents, fetchedNews, fetchedPresentationConfig, fetchedAnnualCalendar, fetchedCuratedLinks] = await Promise.all([
        getEvents(),
        getNews(),
        getPresentationConfig(),
        getAnnualCalendar(),
        getCuratedLinks(),
      ]);
      setEvents(fetchedEvents);
      setNews(fetchedNews);
      setPresentationConfig(fetchedPresentationConfig);
      setAnnualCalendarMonths(fetchedAnnualCalendar);
      setCuratedLinks(fetchedCuratedLinks);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToAuthChanges((user) => {
      setCurrentUser(user);
    });
    const handlePopState = () => {
      setActiveTab(getTabFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      unsubscribe();
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setRegistrations([]);
      return;
    }
    getRegistrations()
      .then(setRegistrations)
      .catch((err) => console.warn('Erro ao carregar inscrições:', err));
  }, [currentUser]);

  const navigateToTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const targetPath = getPathForTab(tab);
      if (
        typeof window.history?.pushState === 'function' &&
        (window.location.pathname !== targetPath || window.location.hash !== '')
      ) {
        window.history.pushState(null, '', targetPath);
      }
      if (typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleSaveEvent = async (
    data: Partial<PampulhaEvent> & Omit<PampulhaEvent, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    await saveEvent(data);
    const updated = await getEvents();
    setEvents(updated);
  };

  const handleDeleteEvent = async (id: string) => {
    await deleteEvent(id);
    const updated = await getEvents();
    setEvents(updated);
  };

  const handleSaveNews = async (
    data: Partial<NewsItem> & Omit<NewsItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    await saveNews(data);
    const updated = await getNews();
    setNews(updated);
  };

  const handleDeleteNews = async (id: string) => {
    await deleteNews(id);
    const updated = await getNews();
    setNews(updated);
  };

  const handleSavePresentationConfig = async (
    data: Omit<PresentationConfig, 'id' | 'updatedAt'>
  ) => {
    const saved = await savePresentationConfig(data);
    setPresentationConfig(saved);
  };

  const handleSaveAnnualCalendar = async (months: AnnualCalendarMonth[]) => {
    const saved = await saveAnnualCalendar(months);
    setAnnualCalendarMonths(saved);
  };

  const handleSaveCuratedLinks = async (links: CuratedLink[]) => {
    const saved = await saveCuratedLinks(links);
    setCuratedLinks(saved);
  };

  const handleDeleteRegistration = async (id: string) => {
    await deleteRegistration(id);
    const updated = await getRegistrations();
    setRegistrations(updated);
  };

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
    setActiveTab('calendar');
  };

  const filteredEvents = filterEvents(events, eventFilters);

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'dark ' : ''}bg-[#faf9f6] dark:bg-[#0c1815] text-[#14261c] dark:text-[#f1f5f4] flex flex-col font-sans selection:bg-[#086357] selection:text-white transition-colors duration-200`}>
      {/* Topo / Header no Estilo Oficial Nova Acrópole (acropolis.org/pt-br) */}
      <header className="sticky top-0 z-40 bg-[#086357] text-white shadow-md border-b border-[#064e44] transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          {/* Nome da Sede: visível apenas na versão do computador (telas md ou maiores) */}
          <div className="hidden md:block">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight">
              Nova Acrópole Pampulha
            </h1>
            <p className="text-[11px] text-white/85 tracking-wide font-medium">
              Filosofia &bull; Cultura &bull; Voluntariado
            </p>
          </div>

          <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-2 sm:gap-3">
            {/* Navegação Principal */}
            <nav aria-label="Navegação Principal" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => navigateToTab('calendar')}
                aria-pressed={activeTab === 'calendar'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'calendar'
                    ? 'bg-white text-[#086357] shadow-md font-bold'
                    : 'text-white/85 hover:text-[#f39300] hover:bg-white/10'
                }`}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Acontece na Semana</span>
                <span className={`hidden sm:inline-block ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  activeTab === 'calendar'
                    ? 'bg-[#086357] text-white'
                    : 'bg-white/20 text-white'
                }`}>
                  {events.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigateToTab('news')}
                aria-pressed={activeTab === 'news'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'news'
                    ? 'bg-white text-[#086357] shadow-md font-bold'
                    : 'text-white/85 hover:text-[#f39300] hover:bg-white/10'
                }`}
              >
                <Newspaper className="w-4 h-4" aria-hidden="true" />
                <span>Notícias do Mês</span>
                <span className={`hidden sm:inline-block ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  activeTab === 'news'
                    ? 'bg-[#086357] text-white'
                    : 'bg-white/20 text-white'
                }`}>
                  {news.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigateToTab('annual-calendar')}
                aria-pressed={activeTab === 'annual-calendar'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'annual-calendar'
                    ? 'bg-white text-[#086357] shadow-md font-bold'
                    : 'text-white/85 hover:text-[#f39300] hover:bg-white/10'
                }`}
              >
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
                <span>Calendário Anual</span>
              </button>

              <button
                type="button"
                onClick={() => navigateToTab('links')}
                aria-pressed={activeTab === 'links'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  activeTab === 'links'
                    ? 'bg-white text-[#086357] shadow-md font-bold'
                    : 'text-white/85 hover:text-[#f39300] hover:bg-white/10'
                }`}
              >
                <Link2 className="w-4 h-4" aria-hidden="true" />
                <span>Links</span>
              </button>
            </nav>

            <div className="h-6 w-px bg-white/20 hidden sm:block" aria-hidden="true" />

            {/* Chave de Modo Claro / Escuro */}
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </div>
      </header>

      {/* Frontispício de Jornal Antigo: Diário da Pampulha */}
      {activeTab !== 'presentation' && activeTab !== 'music' && (
        <div className="bg-stone-100/60 dark:bg-slate-900/40 border-b border-stone-200 dark:border-slate-800 transition-colors">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <DiarioMasthead />
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {(activeTab === 'calendar' || activeTab === 'news') && (
          <PresentationBanner
            config={presentationConfig}
            onOpenPresentation={() => navigateToTab('presentation')}
            isCollapsed={isBannerCollapsed}
            onToggleCollapse={() => setIsBannerCollapsed((prev) => !prev)}
          />
        )}

        {/* Visualização de Calendário */}
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#086357]/10 dark:bg-[#086357]/30 text-[#086357] dark:text-[#5eead4] border border-[#086357]/20 dark:border-[#086357]/50">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Programação da Sede
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Acontece na Semana
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                Confira as palestras, as aulas do Curso de Filosofia, as atividades culturais e as ações de voluntariado promovidas pela Sede Pampulha da Nova Acrópole.
              </p>
            </div>

            <EventFilters
              filters={eventFilters}
              onChange={setEventFilters}
              totalResults={filteredEvents.length}
            />

            <EventList
              events={filteredEvents}
              isLoading={loading}
              onClearFilters={() =>
                setEventFilters({
                  type: 'todos',
                  onlyUpcoming: false,
                  searchQuery: '',
                })
              }
            />
          </div>
        )}

        {/* Visualização de Notícias */}
        {activeTab === 'news' && (
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#086357]/10 dark:bg-[#086357]/30 text-[#086357] dark:text-[#5eead4] border border-[#086357]/20 dark:border-[#086357]/50">
                <Newspaper className="w-3.5 h-3.5" aria-hidden="true" />
                Informativo &bull; Sede Pampulha
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Notícias do Mês
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
                Confira as últimas notícias, os acontecimentos e os eventos nos quais a Nova Acrópole Pampulha esteve presente.
              </p>
            </div>

            <NewsList news={news} isLoading={loading} />
          </div>
        )}

        {/* Visualização de Calendário Anual */}
        {activeTab === 'annual-calendar' && (
          <AnnualCalendarView months={annualCalendarMonths} />
        )}

        {/* Visualização de Links */}
        {activeTab === 'links' && <LinksView links={curatedLinks} />}

        {/* Visualização da Landing Page: Aula de Apresentação */}
        {activeTab === 'presentation' && (
          <PresentationLandingPage
            config={presentationConfig}
            onBack={() => navigateToTab('calendar')}
          />
        )}

        {/* Visualização da Landing Page: Programação Musical */}
        {activeTab === 'music' && (
          <MusicLandingPage onBack={() => navigateToTab('calendar')} />
        )}

        {/* Visualização de Administração */}
        {activeTab === 'admin' && (
          <div>
            {currentUser ? (
              <AdminDashboard
                user={currentUser}
                events={events}
                news={news}
                annualCalendarMonths={annualCalendarMonths}
                curatedLinks={curatedLinks}
                presentationConfig={presentationConfig}
                registrations={registrations}
                onSaveEvent={handleSaveEvent}
                onDeleteEvent={handleDeleteEvent}
                onSaveNews={handleSaveNews}
                onDeleteNews={handleDeleteNews}
                onSaveAnnualCalendar={handleSaveAnnualCalendar}
                onSaveCuratedLinks={handleSaveCuratedLinks}
                onSavePresentationConfig={handleSavePresentationConfig}
                onDeleteRegistration={handleDeleteRegistration}
                onOpenPresentation={() => navigateToTab('presentation')}
                onLogout={handleLogout}
              />
            ) : (
              <div className="text-center py-16 px-6 bg-white dark:bg-slate-900/40 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-[#086357]/10 dark:bg-[#086357]/30 text-[#086357] dark:text-[#5eead4] flex items-center justify-center">
                  <Lock className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Acesso Restrito à Gestão</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  Você precisa estar autenticado com uma conta administrativa para gerenciar o calendário e as notícias da sede Pampulha.
                </p>
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#086357] hover:bg-[#009485] text-white text-xs font-bold shadow-lg shadow-[#086357]/20 transition-all"
                >
                  Entrar no Painel
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Rodapé com Informações Institucionais da Sede (Paleta Oficial acropolis.org) */}
      <footer className="bg-[#14261c] text-stone-200 border-t border-[#086357]/40 mt-auto transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white tracking-tight uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#f39300]" />
                Nova Acrópole Pampulha
              </h3>
              <p className="text-xs text-stone-300 leading-relaxed">
                Escola Internacional de Filosofia à Maneira Clássica. Promovendo a filosofia prática, a cultura humanista e o voluntariado em Belo Horizonte.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white tracking-tight uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#009485]" />
                Onde nos Encontrar
              </h3>
              <ul className="space-y-2 text-xs text-stone-300">
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#f39300] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>JL Mall, Rua Castelo da Beira, 299, loja23</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white tracking-tight uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#f39300]" />
                Tecnologia &amp; Dados
              </h3>
              <p className="text-xs text-stone-300 leading-relaxed">
                {isConnectedToFirebase
                  ? 'Sincronizado em tempo real com Google Firebase Firestore.'
                  : 'Operando em Modo de Demonstração / LocalStorage (Vite SPA — Firebase Hosting).'}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-[#086357]/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
            <p>&copy; {new Date().getFullYear()} Nova Acrópole Pampulha &bull; Todos os direitos reservados.</p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <p className="font-mono text-[11px] text-stone-400">
                Desenvolvido com React 19, TypeScript, Vite &amp; Tailwind CSS
              </p>
              <button
                type="button"
                onClick={() => {
                  if (currentUser) {
                    navigateToTab('admin');
                  } else {
                    setIsLoginModalOpen(true);
                  }
                }}
                aria-pressed={activeTab === 'admin'}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  currentUser
                    ? 'bg-[#086357]/40 text-white border-[#009485]/60 hover:bg-[#086357]/60'
                    : 'text-stone-300 border-stone-700 hover:text-white hover:border-[#009485]/60 hover:bg-white/5'
                }`}
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{currentUser ? 'Painel Admin' : 'Admin'}</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Modal de Login Administrativo */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={(user) => {
          setCurrentUser(user);
          setActiveTab('admin');
        }}
      />
    </div>
  );
};

export default App;
