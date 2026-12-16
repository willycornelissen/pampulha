import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  orderBy,
} from 'firebase/firestore';
import { getFirestoreDb } from './firebase';
import { NewsItem } from '../types/news';
import { INITIAL_MOCK_NEWS } from './mockData';

const LOCAL_STORAGE_KEY = 'pampulha_news';

export const sortNewsByDateDesc = (items: NewsItem[]): NewsItem[] => {
  return [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
};

const readCachedNews = (): NewsItem[] | null => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as NewsItem[];
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const getLocalNews = (): NewsItem[] => {
  const cached = readCachedNews();
  if (cached !== null) {
    return cached;
  }
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_MOCK_NEWS));
  } catch {
    // Ignora falha de escrita em ambiente restrito
  }
  return INITIAL_MOCK_NEWS;
};

const setLocalNews = (items: NewsItem[]): void => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
};

export const resetNewsToDefault = (): void => {
  setLocalNews(INITIAL_MOCK_NEWS);
};

export const getNews = async (): Promise<NewsItem[]> => {
  const db = getFirestoreDb();

  if (db) {
    try {
      const q = query(collection(db, 'news'), orderBy('publishedAt', 'desc'));
      const snapshot = await getDocs(q);
      const items: NewsItem[] = [];
      snapshot.forEach((d) => {
        items.push({ id: d.id, ...d.data() } as NewsItem);
      });

      const sorted = sortNewsByDateDesc(items);
      // Sincroniza o cache local com o estado real do Firestore (inclusive se vazio)
      setLocalNews(sorted);
      return sorted;
    } catch (err) {
      console.warn('Erro ao consultar Firestore, usando cache local de notícias:', err);
      const cached = readCachedNews();
      return sortNewsByDateDesc(cached ?? []);
    }
  }

  return sortNewsByDateDesc(getLocalNews());
};

export const getNewsById = async (id: string): Promise<NewsItem | null> => {
  const db = getFirestoreDb();

  if (db) {
    try {
      const ref = doc(db, 'news', id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() } as NewsItem;
      }
      return null;
    } catch (err) {
      console.warn('Erro ao buscar notícia no Firestore:', err);
    }
  }

  const items = getLocalNews();
  return items.find((n) => n.id === id) || null;
};

export const saveNews = async (
  newsData: Partial<NewsItem> & Omit<NewsItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<NewsItem> => {
  const now = new Date().toISOString();
  const db = getFirestoreDb();

  const id = newsData.id || `news-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const rawItem: Record<string, any> = {
    ...newsData,
    id,
    createdAt: newsData.createdAt || now,
    updatedAt: now,
  };

  // Remover quaisquer campos com valor undefined para total compatibilidade com o Firestore
  const fullItem = Object.entries(rawItem).reduce<Record<string, any>>((acc, [key, value]) => {
    if (value !== undefined) {
      acc[key] = value;
    }
    return acc;
  }, {}) as NewsItem;

  if (db) {
    try {
      const ref = doc(db, 'news', id);
      await setDoc(ref, fullItem);

      // Atualiza também o cache local sem ressuscitar dados de demonstração
      const items = readCachedNews() ?? [];
      const index = items.findIndex((n) => n.id === id);
      if (index >= 0) {
        items[index] = fullItem;
      } else {
        items.push(fullItem);
      }
      setLocalNews(items);

      return fullItem;
    } catch (err) {
      console.error('Erro ao salvar notícia no Firestore:', err);
      throw err;
    }
  }

  const items = getLocalNews();
  const index = items.findIndex((n) => n.id === id);

  if (index >= 0) {
    items[index] = fullItem;
  } else {
    items.push(fullItem);
  }

  setLocalNews(items);
  return fullItem;
};

export const deleteNews = async (id: string): Promise<void> => {
  const db = getFirestoreDb();

  if (db) {
    try {
      const ref = doc(db, 'news', id);
      await deleteDoc(ref);
      const cached = readCachedNews();
      if (cached !== null) {
        setLocalNews(cached.filter((n) => n.id !== id));
      }
      return;
    } catch (err) {
      console.error('Erro ao deletar notícia no Firestore:', err);
      throw err;
    }
  }

  const items = getLocalNews();
  const filtered = items.filter((n) => n.id !== id);
  setLocalNews(filtered);
};
