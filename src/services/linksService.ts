import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFirestoreDb } from './firebase';
import {
  CURATED_LINKS,
  CURATED_LINK_CATEGORY_LABELS,
  CuratedLink,
  CuratedLinkCategory,
  CuratedLinkIcon,
  extractDisplayUrl,
} from '../data/curatedLinks';
import { isFirestorePermissionError } from './presentationService';

const STORAGE_KEY = 'pampulha_curated_links';
const COLLECTION_NAME = 'curated_links';
const DOC_ID = 'items';
const FALLBACK_COLLECTION = 'events';
const FALLBACK_DOC_ID = '__curated_links__';

const VALID_CATEGORIES: CuratedLinkCategory[] = ['filosofia', 'cultura', 'geral'];
const VALID_ICONS: CuratedLinkIcon[] = ['compass', 'book-open', 'link'];

const cloneDefaultLinks = (): CuratedLink[] =>
  CURATED_LINKS.map((item) => ({ ...item }));

const normalizeCategory = (category: unknown): CuratedLinkCategory => {
  if (
    typeof category === 'string' &&
    VALID_CATEGORIES.includes(category as CuratedLinkCategory)
  ) {
    return category as CuratedLinkCategory;
  }
  return 'geral';
};

const normalizeIcon = (icon: unknown): CuratedLinkIcon | undefined => {
  if (
    typeof icon === 'string' &&
    VALID_ICONS.includes(icon as CuratedLinkIcon)
  ) {
    return icon as CuratedLinkIcon;
  }
  return undefined;
};

const normalizeLinks = (rawLinks: unknown): CuratedLink[] => {
  if (!Array.isArray(rawLinks)) {
    return cloneDefaultLinks();
  }

  return rawLinks
    .filter(
      (item): item is Partial<CuratedLink> =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as Partial<CuratedLink>).title === 'string' &&
        (item as Partial<CuratedLink>).title!.trim() !== '' &&
        typeof (item as Partial<CuratedLink>).url === 'string' &&
        (item as Partial<CuratedLink>).url!.trim() !== ''
    )
    .map((item, idx) => {
      const url = item.url!.trim();
      const category = normalizeCategory(item.category);
      const icon = normalizeIcon(item.icon);
      const displayUrl =
        typeof item.displayUrl === 'string' && item.displayUrl.trim() !== ''
          ? item.displayUrl.trim()
          : extractDisplayUrl(url);
      const imageUrl =
        typeof item.imageUrl === 'string' && item.imageUrl.trim() !== ''
          ? item.imageUrl.trim()
          : undefined;

      return {
        id:
          typeof item.id === 'string' && item.id.trim() !== ''
            ? item.id.trim()
            : `link-${idx}-${Date.now()}`,
        title: item.title!.trim(),
        summary: typeof item.summary === 'string' ? item.summary.trim() : '',
        url,
        displayUrl,
        category,
        categoryLabel: CURATED_LINK_CATEGORY_LABELS[category],
        ...(icon ? { icon } : {}),
        ...(imageUrl ? { imageUrl } : {}),
      };
    });
};

const getLocalCuratedLinks = (): CuratedLink[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const defaults = cloneDefaultLinks();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
    return normalizeLinks(JSON.parse(raw));
  } catch {
    return cloneDefaultLinks();
  }
};

const setLocalCuratedLinks = (links: CuratedLink[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
};

export const resetCuratedLinksToDefault = (): void => {
  setLocalCuratedLinks(cloneDefaultLinks());
};

export const getCuratedLinks = async (): Promise<CuratedLink[]> => {
  const db = getFirestoreDb();

  if (db) {
    try {
      const snap = await getDoc(doc(db, COLLECTION_NAME, DOC_ID));
      if (snap.exists()) {
        const data = snap.data() as { links?: unknown };
        const normalized = normalizeLinks(data.links);
        setLocalCuratedLinks(normalized);
        return normalized;
      }
    } catch (err) {
      console.warn(
        'Erro ao consultar links em curated_links/items, tentando fallback:',
        err
      );
    }

    try {
      const fallbackSnap = await getDoc(
        doc(db, FALLBACK_COLLECTION, FALLBACK_DOC_ID)
      );
      if (fallbackSnap.exists()) {
        const data = fallbackSnap.data() as { links?: unknown };
        const normalized = normalizeLinks(data.links);
        setLocalCuratedLinks(normalized);
        return normalized;
      }
    } catch (fallbackErr) {
      console.warn(
        'Erro ao consultar fallback dos links no Firestore, usando armazenamento local:',
        fallbackErr
      );
    }
  }

  return getLocalCuratedLinks();
};

const isFirestoreSizeLimitError = (err: unknown): boolean => {
  const message = String((err as { message?: string })?.message || '').toLowerCase();
  return (
    message.includes('exceeds the maximum allowed size') ||
    message.includes('longer than 1048487 bytes')
  );
};

export const saveCuratedLinks = async (
  links: CuratedLink[]
): Promise<CuratedLink[]> => {
  const normalized = normalizeLinks(links);
  const payload = {
    id: DOC_ID,
    links: normalized,
    updatedAt: new Date().toISOString(),
  };

  const db = getFirestoreDb();

  if (db) {
    try {
      await setDoc(doc(db, COLLECTION_NAME, DOC_ID), payload);
      setLocalCuratedLinks(normalized);
      return normalized;
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        try {
          await setDoc(doc(db, FALLBACK_COLLECTION, FALLBACK_DOC_ID), payload);
          setLocalCuratedLinks(normalized);
          return normalized;
        } catch (fallbackErr) {
          if (isFirestorePermissionError(fallbackErr)) {
            console.error(
              'Permissão negada ao salvar links em curated_links/items e no fallback:',
              fallbackErr
            );
            throw new Error(
              'Permissão negada no Firestore (PERMISSION_DENIED). Atualize as Regras de Segurança no Console do Firebase.'
            );
          }
          if (isFirestoreSizeLimitError(fallbackErr)) {
            throw new Error(
              'O conjunto de links e imagens excedeu o limite de tamanho (1 MB) do documento no Firestore. Use uma URL externa de imagem ou reduza o tamanho das fotos.'
            );
          }
          console.error('Erro ao salvar links no fallback do Firestore:', fallbackErr);
          throw fallbackErr;
        }
      }
      if (isFirestoreSizeLimitError(err)) {
        throw new Error(
          'O conjunto de links e imagens excedeu o limite de tamanho (1 MB) do documento no Firestore. Use uma URL externa de imagem ou reduza o tamanho das fotos.'
        );
      }
      console.error('Erro ao salvar links no Firestore:', err);
      throw err;
    }
  }

  setLocalCuratedLinks(normalized);
  return normalized;
};
