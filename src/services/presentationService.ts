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
  ctaLabel: 'Garantir vaga gratuita',
  updatedAt: '2026-11-30T00:00:00Z',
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
        const merged: PresentationConfig = {
          ...DEFAULT_PRESENTATION_CONFIG,
          ...(snap.data() as Partial<PresentationConfig>),
          id: 'config',
        };
        setLocalConfig(merged);
        return merged;
      }

      const localConfig = getLocalConfig();
      setDoc(ref, localConfig).catch(console.warn);
      return localConfig;
    } catch (err) {
      console.warn(
        'Erro ao consultar configuração da aula no Firestore, usando armazenamento local:',
        err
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
