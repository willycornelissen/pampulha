import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { getFirestoreDb } from './firebase';
import {
  PresentationConfig,
  PresentationRegistration,
  RegistrationSubmitResult,
} from '../types/presentation';

const CONFIG_STORAGE_KEY = 'pampulha_presentation_config';
const REGISTRATIONS_STORAGE_KEY = 'pampulha_presentation_registrations';
const FALLBACK_COLLECTION = 'events';
const FALLBACK_CONFIG_DOC_ID = '__presentation_config__';

export const isFirestorePermissionError = (err: unknown): boolean => {
  const code = (err as { code?: string })?.code;
  const message = String((err as { message?: string })?.message || '').toLowerCase();
  return (
    code === 'permission-denied' ||
    message.includes('permission') ||
    message.includes('insufficient permissions')
  );
};

export const DEFAULT_PRESENTATION_CONFIG: PresentationConfig = {
  id: 'config',
  isActive: true,
  eyebrow: 'Edição Especial • Início de Nova Turma',
  courseTitle: 'Filosofia para Viver',
  bannerHeadline: 'Participe da Aula de Apresentação',
  description:
    'A Filosofia Prática ensina a conciliar sentimento, pensamento e ação, pensar por si mesmo e dar sentido à vida. Participe da aula de apresentação presencial e gratuita.',
  dateLabel: '27 de janeiro de 2027, às 19h30',
  formatLabel: 'Presencial',
  locationName: 'Nova Acrópole Pampulha',
  locationAddress:
    'Rua Castelo da Beira, 299, bairro Castelo, Belo Horizonte — JL Mall, Sala 23',
  investmentLabel: 'Entrada gratuita mediante inscrição',
  ctaLabel: 'Clique para saber mais',
  updatedAt: '2026-11-30T00:00:00Z',
};

const normalizeLegacyCtaLabel = (ctaLabel?: string): string => {
  if (!ctaLabel || ctaLabel.trim().toLowerCase() === 'garantir vaga gratuita') {
    return DEFAULT_PRESENTATION_CONFIG.ctaLabel;
  }
  return ctaLabel;
};

const getLocalConfig = (): PresentationConfig => {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        CONFIG_STORAGE_KEY,
        JSON.stringify(DEFAULT_PRESENTATION_CONFIG)
      );
      return DEFAULT_PRESENTATION_CONFIG;
    }
    const parsed = JSON.parse(raw) as Partial<PresentationConfig>;
    return {
      ...DEFAULT_PRESENTATION_CONFIG,
      ...parsed,
      ctaLabel: normalizeLegacyCtaLabel(parsed.ctaLabel),
      id: 'config',
    };
  } catch {
    return DEFAULT_PRESENTATION_CONFIG;
  }
};

const setLocalConfig = (config: PresentationConfig): void => {
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
};

const getLocalRegistrations = (): PresentationRegistration[] => {
  try {
    const raw = localStorage.getItem(REGISTRATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PresentationRegistration[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const setLocalRegistrations = (items: PresentationRegistration[]): void => {
  localStorage.setItem(REGISTRATIONS_STORAGE_KEY, JSON.stringify(items));
};

const sortRegistrationsDesc = (
  items: PresentationRegistration[]
): PresentationRegistration[] => {
  return [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

const mergeWithDefaultConfig = (
  data: Partial<PresentationConfig>
): PresentationConfig => ({
  ...DEFAULT_PRESENTATION_CONFIG,
  ...data,
  ctaLabel: normalizeLegacyCtaLabel(data.ctaLabel),
  id: 'config',
});

export const resetPresentationToDefault = (): void => {
  setLocalConfig(DEFAULT_PRESENTATION_CONFIG);
  setLocalRegistrations([]);
};

export const getPresentationConfig = async (): Promise<PresentationConfig> => {
  const db = getFirestoreDb();

  if (db) {
    try {
      const ref = doc(db, 'presentation', 'config');
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const merged = mergeWithDefaultConfig(
          snap.data() as Partial<PresentationConfig>
        );
        setLocalConfig(merged);
        return merged;
      }
    } catch (err) {
      console.warn(
        'Erro ao consultar apresentação em presentation/config, tentando fallback:',
        err
      );
    }

    try {
      const fallbackRef = doc(db, FALLBACK_COLLECTION, FALLBACK_CONFIG_DOC_ID);
      const fallbackSnap = await getDoc(fallbackRef);
      if (fallbackSnap.exists()) {
        const merged = mergeWithDefaultConfig(
          fallbackSnap.data() as Partial<PresentationConfig>
        );
        setLocalConfig(merged);
        return merged;
      }
    } catch (fallbackErr) {
      console.warn(
        'Erro ao consultar fallback de apresentação no Firestore, usando armazenamento local:',
        fallbackErr
      );
    }
  }

  return getLocalConfig();
};

export const savePresentationConfig = async (
  data: Omit<PresentationConfig, 'id' | 'updatedAt'>
): Promise<PresentationConfig> => {
  const fullConfig: PresentationConfig = {
    ...data,
    id: 'config',
    updatedAt: new Date().toISOString(),
  };

  const db = getFirestoreDb();

  if (db) {
    try {
      await setDoc(doc(db, 'presentation', 'config'), fullConfig);
      setLocalConfig(fullConfig);
      return fullConfig;
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        try {
          await setDoc(
            doc(db, FALLBACK_COLLECTION, FALLBACK_CONFIG_DOC_ID),
            fullConfig
          );
          setLocalConfig(fullConfig);
          return fullConfig;
        } catch (fallbackErr) {
          console.error(
            'Permissão negada ao salvar configuração em presentation/config e no fallback:',
            fallbackErr
          );
          throw new Error(
            'Permissão negada no Firestore (PERMISSION_DENIED). Atualize as Regras de Segurança no Console do Firebase para liberar a coleção "presentation".'
          );
        }
      }
      console.error('Erro ao salvar configuração da aula no Firestore:', err);
      throw err;
    }
  }

  setLocalConfig(fullConfig);
  return fullConfig;
};

export const getRegistrations = async (): Promise<PresentationRegistration[]> => {
  const db = getFirestoreDb();

  if (db) {
    try {
      const q = query(
        collection(db, 'presentation_registrations'),
        orderBy('createdAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const registrations: PresentationRegistration[] = [];
      snapshot.forEach((d) => {
        registrations.push({
          id: d.id,
          ...d.data(),
        } as PresentationRegistration);
      });
      return sortRegistrationsDesc(registrations);
    } catch (err) {
      console.warn(
        'Erro ao consultar inscrições no Firestore, usando armazenamento local:',
        err
      );
    }
  }

  return sortRegistrationsDesc(getLocalRegistrations());
};

export const submitRegistration = async (data: {
  name: string;
  email: string;
  whatsapp: string;
  eventDateLabel: string;
}): Promise<RegistrationSubmitResult> => {
  const name = data.name.trim();
  const email = data.email.trim();
  const whatsapp = data.whatsapp.trim();

  if (!name || !email || !email.includes('@') || !whatsapp) {
    throw new Error(
      'Preencha nome, e-mail válido e WhatsApp para concluir a inscrição.'
    );
  }

  const registration: PresentationRegistration = {
    id: `reg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    name,
    email,
    whatsapp,
    eventDateLabel: data.eventDateLabel,
    createdAt: new Date().toISOString(),
  };

  const existing = getLocalRegistrations();
  setLocalRegistrations([registration, ...existing]);

  const db = getFirestoreDb();
  if (db) {
    try {
      await setDoc(
        doc(db, 'presentation_registrations', registration.id),
        registration
      );
      return { registration, syncedToCloud: true };
    } catch (err) {
      console.warn(
        'Inscrição salva localmente, mas não foi possível sincronizar com o Firestore:',
        err
      );
      return { registration, syncedToCloud: false };
    }
  }

  return { registration, syncedToCloud: false };
};

export const deleteRegistration = async (id: string): Promise<void> => {
  const db = getFirestoreDb();

  if (db) {
    try {
      await deleteDoc(doc(db, 'presentation_registrations', id));
    } catch (err) {
      console.error('Erro ao excluir inscrição no Firestore:', err);
      throw err;
    }
  }

  const filtered = getLocalRegistrations().filter((item) => item.id !== id);
  setLocalRegistrations(filtered);
};
