import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirestoreDb } from './firebase';
import {
  ANNUAL_CALENDAR_MONTHS,
  AnnualCalendarMonth,
} from '../data/annualCalendar';
import { isFirestorePermissionError } from './presentationService';

const STORAGE_KEY = 'pampulha_annual_calendar';
const COLLECTION_NAME = 'annual_calendar';
const DOC_ID = 'months';
const FALLBACK_COLLECTION = 'events';
const FALLBACK_DOC_ID = '__annual_calendar__';

const cloneDefaultMonths = (): AnnualCalendarMonth[] =>
  ANNUAL_CALENDAR_MONTHS.map((m) => ({
    ...m,
    events: m.events.map((evt) => ({ ...evt })),
  }));

const normalizeMonths = (rawMonths: unknown): AnnualCalendarMonth[] => {
  if (!Array.isArray(rawMonths)) {
    return cloneDefaultMonths();
  }

  const byIndex = new Map<number, AnnualCalendarMonth>();
  for (const item of rawMonths) {
    if (
      item &&
      typeof item === 'object' &&
      typeof (item as AnnualCalendarMonth).monthIndex === 'number'
    ) {
      const m = item as AnnualCalendarMonth;
      byIndex.set(m.monthIndex, m);
    }
  }

  return ANNUAL_CALENDAR_MONTHS.map((defaultMonth) => {
    const saved = byIndex.get(defaultMonth.monthIndex);
    if (!saved || !Array.isArray(saved.events)) {
      return {
        ...defaultMonth,
        events: defaultMonth.events.map((evt) => ({ ...evt })),
      };
    }

    return {
      monthIndex: defaultMonth.monthIndex,
      monthName: defaultMonth.monthName,
      events: saved.events
        .filter((evt) => evt && typeof evt.title === 'string' && evt.title.trim() !== '')
        .map((evt, idx) => ({
          id: evt.id || `anual-${defaultMonth.monthIndex}-${idx}`,
          title: evt.title,
          ...(evt.dateLabel ? { dateLabel: evt.dateLabel } : {}),
          ...(evt.link ? { link: evt.link } : {}),
        })),
    };
  });
};

const getLocalAnnualCalendar = (): AnnualCalendarMonth[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const defaults = cloneDefaultMonths();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
    return normalizeMonths(JSON.parse(raw));
  } catch {
    return cloneDefaultMonths();
  }
};

const setLocalAnnualCalendar = (months: AnnualCalendarMonth[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(months));
};

export const resetAnnualCalendarToDefault = (): void => {
  setLocalAnnualCalendar(cloneDefaultMonths());
};

export const getAnnualCalendar = async (): Promise<AnnualCalendarMonth[]> => {
  const db = getFirestoreDb();

  if (db) {
    try {
      const snap = await getDoc(doc(db, COLLECTION_NAME, DOC_ID));
      if (snap.exists()) {
        const data = snap.data() as { months?: unknown };
        const normalized = normalizeMonths(data.months);
        setLocalAnnualCalendar(normalized);
        return normalized;
      }
    } catch (err) {
      console.warn(
        'Erro ao consultar calendário anual em annual_calendar/months, tentando fallback:',
        err
      );
    }

    try {
      const fallbackSnap = await getDoc(doc(db, FALLBACK_COLLECTION, FALLBACK_DOC_ID));
      if (fallbackSnap.exists()) {
        const data = fallbackSnap.data() as { months?: unknown };
        const normalized = normalizeMonths(data.months);
        setLocalAnnualCalendar(normalized);
        return normalized;
      }
    } catch (fallbackErr) {
      console.warn(
        'Erro ao consultar fallback do calendário anual no Firestore, usando armazenamento local:',
        fallbackErr
      );
    }
  }

  return getLocalAnnualCalendar();
};

export const saveAnnualCalendar = async (
  months: AnnualCalendarMonth[]
): Promise<AnnualCalendarMonth[]> => {
  const normalized = normalizeMonths(months);
  const payload = {
    id: DOC_ID,
    months: normalized,
    updatedAt: new Date().toISOString(),
  };

  const db = getFirestoreDb();

  if (db) {
    try {
      await setDoc(doc(db, COLLECTION_NAME, DOC_ID), payload);
      setLocalAnnualCalendar(normalized);
      return normalized;
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        try {
          await setDoc(doc(db, FALLBACK_COLLECTION, FALLBACK_DOC_ID), payload);
          setLocalAnnualCalendar(normalized);
          return normalized;
        } catch (fallbackErr) {
          console.error(
            'Permissão negada ao salvar calendário anual em annual_calendar/months e no fallback:',
            fallbackErr
          );
          throw new Error(
            'Permissão negada no Firestore (PERMISSION_DENIED). Atualize as Regras de Segurança no Console do Firebase.'
          );
        }
      }
      console.error('Erro ao salvar calendário anual no Firestore:', err);
      throw err;
    }
  }

  setLocalAnnualCalendar(normalized);
  return normalized;
};
