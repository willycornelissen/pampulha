import React, { useState, useEffect } from 'react';
import {
  Calendar,
  CalendarDays,
  Newspaper,
  Plus,
  Edit2,
  Trash2,
  LogOut,
  Database,
  Download,
  Upload,
  Info,
  CloudUpload,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Sparkles,
  Link2,
  ExternalLink,
} from 'lucide-react';
import { collection, doc, setDoc, getDocs, query, limit } from 'firebase/firestore';
import { AuthUser } from '../../types/auth';
import { PampulhaEvent, EVENT_TYPE_LABELS } from '../../types/event';
import { NewsItem, NEWS_CATEGORY_LABELS } from '../../types/news';
import {
  PresentationConfig,
  PresentationRegistration,
} from '../../types/presentation';
import {
  DEFAULT_PRESENTATION_CONFIG,
  savePresentationConfig,
  isFirestorePermissionError,
} from '../../services/presentationService';
import {
  ANNUAL_CALENDAR_MONTHS,
  AnnualCalendarMonth,
} from '../../data/annualCalendar';
import { saveAnnualCalendar } from '../../services/annualCalendarService';
import { CURATED_LINKS, CuratedLink } from '../../data/curatedLinks';
import { saveCuratedLinks } from '../../services/linksService';
import { isFirebaseConfigured, getFirestoreDb } from '../../services/firebase';
import { EventFormModal } from './EventFormModal';
import { NewsFormModal } from './NewsFormModal';
import { LinkFormModal } from './LinkFormModal';
import { PresentationAdminTab } from './PresentationAdminTab';
import { AnnualCalendarAdminTab } from './AnnualCalendarAdminTab';

interface AdminDashboardProps {
  user: AuthUser;
  events: PampulhaEvent[];
  news: NewsItem[];
  annualCalendarMonths?: AnnualCalendarMonth[];
  curatedLinks?: CuratedLink[];
  presentationConfig?: PresentationConfig;
  registrations?: PresentationRegistration[];
  onSaveEvent: (data: Partial<PampulhaEvent> & Omit<PampulhaEvent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  onSaveNews: (data: Partial<NewsItem> & Omit<NewsItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDeleteNews: (id: string) => Promise<void>;
  onSaveAnnualCalendar?: (months: AnnualCalendarMonth[]) => Promise<void>;
  onSaveCuratedLinks?: (links: CuratedLink[]) => Promise<void>;
  onSavePresentationConfig?: (data: Omit<PresentationConfig, 'id' | 'updatedAt'>) => Promise<void>;
  onDeleteRegistration?: (id: string) => Promise<void>;
  onOpenPresentation?: () => void;
  onLogout: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  events,
  news,
  annualCalendarMonths = ANNUAL_CALENDAR_MONTHS,
  curatedLinks = CURATED_LINKS,
  presentationConfig = DEFAULT_PRESENTATION_CONFIG,
  registrations = [],
  onSaveEvent,
  onDeleteEvent,
  onSaveNews,
  onDeleteNews,
  onSaveAnnualCalendar = async () => {},
  onSaveCuratedLinks = async () => {},
  onSavePresentationConfig = async () => {},
  onDeleteRegistration = async () => {},
  onOpenPresentation,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<'events' | 'news' | 'annual-calendar' | 'links' | 'presentation'>('events');
  const totalAnnualEvents = annualCalendarMonths.reduce(
    (sum, month) => sum + month.events.length,
    0
  );
  const [editingEvent, setEditingEvent] = useState<PampulhaEvent | null>(null);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);

  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);

  const [editingLink, setEditingLink] = useState<CuratedLink | null>(null);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linksFeedback, setLinksFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    isPermission?: boolean;
  } | null>(null);

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [firestorePermissionDenied, setFirestorePermissionDenied] = useState(false);

  const isConnectedToFirebase = isFirebaseConfigured();

  useEffect(() => {
    if (!isConnectedToFirebase) return;

    const testFirestoreAccess = async () => {
      const db = getFirestoreDb();
      if (!db) return;
      try {
        const eventsRef = collection(db, 'events');
        await getDocs(query(eventsRef, limit(1)));
        setFirestorePermissionDenied(false);
      } catch (err: any) {
        if (err?.code === 'permission-denied' || String(err?.message || '').toLowerCase().includes('permission')) {
          setFirestorePermissionDenied(true);
        }
      }
    };

    testFirestoreAccess();
  }, [isConnectedToFirebase]);

  const handlePublishToFirebase = async () => {
    const db = getFirestoreDb();
    if (!db) {
      setSyncFeedback({
        type: 'error',
        message: 'Firebase não está configurado nesta instalação.',
      });
      return;
    }

    setIsSyncing(true);
    setSyncFeedback(null);

    try {
      let eventsToUpload = events;
      if (eventsToUpload.length === 0) {
        try {
          const raw = localStorage.getItem('pampulha_events');
          if (raw) eventsToUpload = JSON.parse(raw);
        } catch {}
      }

      let newsToUpload = news;
      if (newsToUpload.length === 0) {
        try {
          const raw = localStorage.getItem('pampulha_news');
          if (raw) newsToUpload = JSON.parse(raw);
        } catch {}
      }

      for (const evt of eventsToUpload) {
        await setDoc(doc(db, 'events', evt.id), evt);
      }
      for (const item of newsToUpload) {
        await setDoc(doc(db, 'news', item.id), item);
      }
      await savePresentationConfig(presentationConfig);
      await saveAnnualCalendar(annualCalendarMonths);
      await saveCuratedLinks(curatedLinks);
      setFirestorePermissionDenied(false);
      setSyncFeedback({
        type: 'success',
        message: `Sucesso! ${eventsToUpload.length} eventos, ${newsToUpload.length} notícias e configurações do destaque foram publicados no Firebase. Recarregando página...`,
      });
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (err: any) {
      console.error('Erro ao sincronizar com Firestore:', err);
      if (err?.code === 'permission-denied' || String(err?.message || '').toLowerCase().includes('permission')) {
        setFirestorePermissionDenied(true);
        setSyncFeedback({
          type: 'error',
          message: 'Permissão negada (PERMISSION_DENIED): as Regras de Segurança do Firestore no Console do Firebase estão bloqueando a gravação.',
        });
      } else {
        setSyncFeedback({
          type: 'error',
          message: `Falha ao enviar dados: ${err.message || 'Erro desconhecido'}`,
        });
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreateEvent = () => {
    setEditingEvent(null);
    setIsEventModalOpen(true);
  };

  const handleEditEvent = (event: PampulhaEvent) => {
    setEditingEvent(event);
    setIsEventModalOpen(true);
  };

  const handleDeleteEventClick = async (id: string, title: string) => {
    if (window.confirm(`Tem certeza que deseja excluir o evento "${title}"?`)) {
      await onDeleteEvent(id);
    }
  };

  const handleCreateNews = () => {
    setEditingNews(null);
    setIsNewsModalOpen(true);
  };

  const handleEditNews = (item: NewsItem) => {
    setEditingNews(item);
    setIsNewsModalOpen(true);
  };

  const handleDeleteNewsClick = async (id: string, title: string) => {
    if (window.confirm(`Tem certeza que deseja excluir a notícia "${title}"?`)) {
      await onDeleteNews(id);
    }
  };

  const handleCreateLink = () => {
    setEditingLink(null);
    setIsLinkModalOpen(true);
  };

  const handleEditLink = (item: CuratedLink) => {
    setEditingLink(item);
    setIsLinkModalOpen(true);
  };

  const handleSaveLinkItem = async (
    data: Omit<CuratedLink, 'id'> & { id?: string }
  ) => {
    const newId =
      data.id ||
      `link-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const savedItem: CuratedLink = {
      id: newId,
      title: data.title,
      summary: data.summary,
      url: data.url,
      displayUrl: data.displayUrl,
      category: data.category,
      categoryLabel: data.categoryLabel,
      ...(data.icon ? { icon: data.icon } : {}),
      ...(data.imageUrl ? { imageUrl: data.imageUrl } : {}),
    };

    const nextLinks = data.id
      ? curatedLinks.map((item) => (item.id === data.id ? savedItem : item))
      : [...curatedLinks, savedItem];

    setLinksFeedback(null);
    try {
      await onSaveCuratedLinks(nextLinks);
      setLinksFeedback({
        type: 'success',
        message: data.id
          ? `Link "${savedItem.title}" atualizado com sucesso.`
          : `Link "${savedItem.title}" adicionado com sucesso.`,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao salvar link.';
      if (isFirestorePermissionError(err)) {
        setLinksFeedback({ type: 'error', message: msg, isPermission: true });
      }
      throw err;
    }
  };

  const handleDeleteLinkClick = async (item: CuratedLink) => {
    if (
      !window.confirm(`Tem certeza que deseja excluir o link "${item.title}"?`)
    ) {
      return;
    }

    const nextLinks = curatedLinks.filter((link) => link.id !== item.id);
    setLinksFeedback(null);
    try {
      await onSaveCuratedLinks(nextLinks);
      setLinksFeedback({
        type: 'success',
        message: `Link "${item.title}" excluído com sucesso.`,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao excluir link.';
      setLinksFeedback({
        type: 'error',
        message: msg,
        isPermission: isFirestorePermissionError(err),
      });
    }
  };

  const handleExportData = () => {
    const backup = {
      version: 4,
      exportedAt: new Date().toISOString(),
      events,
      news,
      annualCalendarMonths,
      curatedLinks,
      presentationConfig,
      registrations,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dados-pampulha-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const data = JSON.parse(text);
        if (Array.isArray(data.events)) {
          localStorage.setItem('pampulha_events', JSON.stringify(data.events));
        }
        if (Array.isArray(data.news)) {
          localStorage.setItem('pampulha_news', JSON.stringify(data.news));
        }
        if (Array.isArray(data.annualCalendarMonths)) {
          localStorage.setItem('pampulha_annual_calendar', JSON.stringify(data.annualCalendarMonths));
        }
        if (Array.isArray(data.curatedLinks)) {
          localStorage.setItem('pampulha_curated_links', JSON.stringify(data.curatedLinks));
        }
        if (data.presentationConfig && typeof data.presentationConfig === 'object') {
          localStorage.setItem('pampulha_presentation_config', JSON.stringify(data.presentationConfig));
        }
        if (Array.isArray(data.registrations)) {
          localStorage.setItem('pampulha_presentation_registrations', JSON.stringify(data.registrations));
        }
        window.location.reload();
      } catch (err) {
        alert('Falha ao importar o arquivo. Certifique-se de que é um JSON exportado do painel.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Barra de Status do Painel Admin */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#086357]/10 dark:bg-[#086357]/30 text-[#086357] dark:text-[#5eead4] flex items-center justify-center font-bold">
            ADM
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
              Painel de Gestão Pampulha
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Conectado como <span className="text-slate-800 dark:text-slate-200 font-semibold">{user.email || user.displayName}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isConnectedToFirebase ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Firebase Firestore Ativo
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              Modo Local / Demonstração
            </span>
          )}

          <button
            type="button"
            onClick={onLogout}
            aria-label="Sair do painel administrativo"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 dark:hover:text-white transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sair</span>
          </button>
        </div>
      </div>

      {/* Banner explicativo e ferramentas de sincronização quando em Modo Local */}
      {!isConnectedToFirebase && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
          <div>
            <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200">
              <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>Modo Local: dados salvos exclusivamente no navegador deste dispositivo</span>
            </div>
            <p className="text-amber-800 dark:text-amber-300/90 mt-1">
              Para que os eventos e notícias sejam compartilhados em tempo real entre o computador, o celular e todos os visitantes, configure o banco de dados online (Firebase Firestore). Você também pode exportar os dados daqui para importar no celular.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
            <button
              type="button"
              onClick={handleExportData}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar Dados</span>
            </button>
            <label
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#086357] hover:bg-[#009485] text-white shadow-sm cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Importar Dados</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportData}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      {/* Alerta de Permissão do Firebase Firestore (apenas se houver bloqueio de regras) */}
      {isConnectedToFirebase && firestorePermissionDenied && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
          <div>
            <div className="flex items-center gap-1.5 font-bold text-rose-900 dark:text-rose-200">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>Regras do Firebase bloqueando acesso (PERMISSION_DENIED)</span>
            </div>
            <p className="text-rose-800 dark:text-rose-300/90 mt-1">
              O Firebase está conectado, mas as <strong>Regras do Firestore</strong> no Console do Firebase estão bloqueando a leitura/gravação.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePublishToFirebase}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white shadow-sm cursor-pointer transition-colors shrink-0"
          >
            {isSyncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudUpload className="w-3.5 h-3.5" />}
            <span>{isSyncing ? 'Testando gravação...' : 'Tentar Enviar para o Firebase'}</span>
          </button>
        </div>
      )}

      {syncFeedback && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
            syncFeedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          {syncFeedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
          )}
          <span>{syncFeedback.message}</span>
        </div>
      )}

      {/* Navegação entre Abas do Admin */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('events')}
            aria-pressed={activeTab === 'events'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'events'
                ? 'bg-[#086357] text-white shadow-lg shadow-[#086357]/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-[#086357] dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4" aria-hidden="true" />
            <span>Gerenciar Acontece na Semana ({events.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('news')}
            aria-pressed={activeTab === 'news'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'news'
                ? 'bg-[#086357] text-white shadow-lg shadow-[#086357]/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-[#086357] dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Newspaper className="w-4 h-4" aria-hidden="true" />
            <span>Gerenciar Notícias ({news.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('annual-calendar')}
            aria-pressed={activeTab === 'annual-calendar'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'annual-calendar'
                ? 'bg-[#086357] text-white shadow-lg shadow-[#086357]/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-[#086357] dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
            <span>Gerenciar Calendário ({totalAnnualEvents})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('links')}
            aria-pressed={activeTab === 'links'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'links'
                ? 'bg-[#086357] text-white shadow-lg shadow-[#086357]/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-[#086357] dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Link2 className="w-4 h-4" aria-hidden="true" />
            <span>Gerenciar Links ({curatedLinks.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('presentation')}
            aria-pressed={activeTab === 'presentation'}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'presentation'
                ? 'bg-[#086357] text-white shadow-lg shadow-[#086357]/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-[#086357] dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#f39300]" aria-hidden="true" />
            <span>Destaque Sazonal ({registrations.length})</span>
            <span
              className={`w-2 h-2 rounded-full ${
                presentationConfig.isActive ? 'bg-[#f39300]' : 'bg-slate-400'
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {activeTab === 'events' && (
          <button
            type="button"
            onClick={handleCreateEvent}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#086357] hover:bg-[#009485] text-white transition-all shadow-md shadow-[#086357]/20"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Adicionar Novo Evento</span>
          </button>
        )}

        {activeTab === 'news' && (
          <button
            type="button"
            onClick={handleCreateNews}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#086357] hover:bg-[#009485] text-white transition-all shadow-md shadow-[#086357]/20"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Publicar Nova Notícia</span>
          </button>
        )}

        {activeTab === 'links' && (
          <button
            type="button"
            onClick={handleCreateLink}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#086357] hover:bg-[#009485] text-white transition-all shadow-md shadow-[#086357]/20"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Adicionar Novo Link</span>
          </button>
        )}
      </div>

      {/* Conteúdo da Aba Eventos */}
      {activeTab === 'events' && (
        <div className="space-y-3">
          {events.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-sm shadow-sm">
              Nenhum evento cadastrado no momento.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 shadow-sm">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th scope="col" className="px-4 py-3">Data / Hora</th>
                    <th scope="col" className="px-4 py-3">Título</th>
                    <th scope="col" className="px-4 py-3">Categoria</th>
                    <th scope="col" className="px-4 py-3">Local</th>
                    <th scope="col" className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                  {events.map((evt) => (
                    <tr key={evt.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap font-mono font-medium text-[#086357] dark:text-[#5eead4]">
                        {evt.date} às {evt.time}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white max-w-xs truncate">
                        {evt.title}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {EVENT_TYPE_LABELS[evt.type]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                        {evt.location}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => handleEditEvent(evt)}
                          aria-label={`Editar evento: ${evt.title}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#086357] dark:hover:text-[#5eead4] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEventClick(evt.id, evt.title)}
                          aria-label={`Excluir evento: ${evt.title}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Conteúdo da Aba Notícias */}
      {activeTab === 'news' && (
        <div className="space-y-3">
          {news.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-sm shadow-sm">
              Nenhuma notícia cadastrada no momento.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 shadow-sm">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th scope="col" className="px-4 py-3">Data</th>
                    <th scope="col" className="px-4 py-3">Título</th>
                    <th scope="col" className="px-4 py-3">Categoria</th>
                    <th scope="col" className="px-4 py-3">Autor</th>
                    <th scope="col" className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                  {news.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-[#086357] dark:text-[#5eead4]">
                        {item.publishedAt}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white max-w-sm truncate">
                        {item.title}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {NEWS_CATEGORY_LABELS[item.category]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {item.author || 'Pampulha'}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => handleEditNews(item)}
                          aria-label={`Editar notícia: ${item.title}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#086357] dark:hover:text-[#5eead4] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteNewsClick(item.id, item.title)}
                          aria-label={`Excluir notícia: ${item.title}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Conteúdo da Aba Gerenciar Calendário (Calendário Anual) */}
      {activeTab === 'annual-calendar' && (
        <AnnualCalendarAdminTab
          months={annualCalendarMonths}
          onSaveMonths={onSaveAnnualCalendar}
        />
      )}

      {/* Conteúdo da Aba Gerenciar Links */}
      {activeTab === 'links' && (
        <div className="space-y-4">
          {linksFeedback && (
            <div
              role="status"
              className={`p-4 rounded-xl border text-xs space-y-2 ${
                linksFeedback.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center gap-2 font-medium">
                {linksFeedback.type === 'success' ? (
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                )}
                <span>{linksFeedback.message}</span>
              </div>

              {linksFeedback.isPermission && (
                <div className="pt-1 space-y-1.5 text-[11px] text-rose-900 dark:text-rose-200/90">
                  <p>
                    Adicione esta regra em{' '}
                    <strong>
                      Firebase Console &rarr; Firestore Database &rarr; Regras
                    </strong>{' '}
                    (ou publique o arquivo <code>firestore.rules</code>):
                  </p>
                  <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-100 overflow-x-auto font-mono text-[10px] leading-relaxed">
{`match /curated_links/{docId} {
  allow read: if true;
  allow write: if request.auth != null;
}`}
                  </pre>
                </div>
              )}
            </div>
          )}

          {curatedLinks.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-sm shadow-sm">
              Nenhum link cadastrado no momento.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 shadow-sm">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th scope="col" className="px-4 py-3">Título</th>
                    <th scope="col" className="px-4 py-3">URL</th>
                    <th scope="col" className="px-4 py-3">Categoria</th>
                    <th scope="col" className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                  {curatedLinks.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white max-w-xs truncate">
                        {item.title}
                      </td>
                      <td className="px-4 py-3 max-w-sm">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[#086357] dark:text-[#5eead4] hover:underline truncate max-w-full"
                        >
                          <span className="truncate">{item.displayUrl}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {item.categoryLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => handleEditLink(item)}
                          aria-label={`Editar link: ${item.title}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#086357] dark:hover:text-[#5eead4] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLinkClick(item)}
                          aria-label={`Excluir link: ${item.title}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Conteúdo da Aba Destaque Sazonal */}
      {activeTab === 'presentation' && (
        <PresentationAdminTab
          config={presentationConfig}
          registrations={registrations}
          onSaveConfig={onSavePresentationConfig}
          onDeleteRegistration={onDeleteRegistration}
          onPreviewLanding={onOpenPresentation}
        />
      )}

      {/* Modais de Formulários */}
      <EventFormModal
        isOpen={isEventModalOpen}
        event={editingEvent}
        onClose={() => setIsEventModalOpen(false)}
        onSave={onSaveEvent}
      />

      <NewsFormModal
        isOpen={isNewsModalOpen}
        news={editingNews}
        onClose={() => setIsNewsModalOpen(false)}
        onSave={onSaveNews}
      />

      <LinkFormModal
        isOpen={isLinkModalOpen}
        link={editingLink}
        onClose={() => setIsLinkModalOpen(false)}
        onSave={handleSaveLinkItem}
      />
    </div>
  );
};
