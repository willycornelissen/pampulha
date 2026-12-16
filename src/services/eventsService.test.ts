import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as firestore from 'firebase/firestore';
import * as firebaseService from './firebase';
import {
  getEvents,
  getEventById,
  filterEvents,
  saveEvent,
  deleteEvent,
  resetEventsToDefault,
} from './eventsService';
import { PampulhaEvent } from '../types/event';

vi.mock('firebase/firestore', async (importOriginal) => {
  const actual = await importOriginal<typeof import('firebase/firestore')>();
  return {
    ...actual,
    collection: vi.fn((_db, name) => ({ name })),
    doc: vi.fn((_db, _col, id) => ({ id })),
    query: vi.fn((ref) => ref),
    orderBy: vi.fn(() => ({})),
    getDocs: vi.fn(),
    setDoc: vi.fn(),
    deleteDoc: vi.fn(),
  };
});

vi.mock('./firebase', () => ({
  getFirestoreDb: vi.fn(() => null),
  getFirebaseAuth: vi.fn(() => null),
  getFirebaseStorage: vi.fn(() => null),
  getFirebaseApp: vi.fn(() => null),
  isFirebaseConfigured: vi.fn(() => false),
}));

describe('eventsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(firebaseService.getFirestoreDb).mockReturnValue(null);
    localStorage.clear();
    resetEventsToDefault();
  });

  it('retorna os eventos iniciais ordenados cronologicamente', async () => {
    const events = await getEvents();
    expect(events.length).toBeGreaterThan(0);

    // Verifica ordenação cronológica crescente (data e hora)
    for (let i = 0; i < events.length - 1; i++) {
      const current = `${events[i]!.date}T${events[i]!.time}`;
      const next = `${events[i + 1]!.date}T${events[i + 1]!.time}`;
      expect(current.localeCompare(next)).toBeLessThanOrEqual(0);
    }
  });

  it('busca um evento pelo ID', async () => {
    const events = await getEvents();
    const target = events[0]!;

    const found = await getEventById(target.id);
    expect(found).not.toBeNull();
    expect(found?.title).toBe(target.title);

    const notFound = await getEventById('inexistente');
    expect(notFound).toBeNull();
  });

  it('filtra eventos por tipo de atividade', async () => {
    const events = await getEvents();

    const palestras = filterEvents(events, {
      type: 'palestra',
      onlyUpcoming: false,
      searchQuery: '',
    });

    expect(palestras.length).toBeGreaterThan(0);
    expect(palestras.every((e) => e.type === 'palestra')).toBe(true);
  });

  it('filtra eventos por busca textual no título ou descrição', async () => {
    const events = await getEvents();

    const results = filterEvents(events, {
      type: 'todos',
      onlyUpcoming: false,
      searchQuery: 'platão',
    });

    expect(results.length).toBeGreaterThan(0);
    expect(
      results.some((e) => e.title.toLowerCase().includes('platão') || e.description.toLowerCase().includes('platão'))
    ).toBe(true);
  });

  it('permite criar e atualizar um evento', async () => {
    const newEvent: Omit<PampulhaEvent, 'id' | 'createdAt' | 'updatedAt'> = {
      title: 'Nova Palestra de Teste',
      description: 'Descrição da palestra',
      type: 'palestra',
      date: '2026-12-01',
      time: '19:00',
      location: 'Sede Pampulha',
      isFree: true,
    };

    const saved = await saveEvent(newEvent);
    expect(saved.id).toBeDefined();
    expect(saved.title).toBe(newEvent.title);

    const fetched = await getEventById(saved.id);
    expect(fetched).not.toBeNull();

    // Atualização
    const updated = await saveEvent({
      ...saved,
      title: 'Título Atualizado',
    });
    expect(updated.title).toBe('Título Atualizado');
  });

  it('salva evento sem registrationUrl e remove quaisquer propriedades undefined', async () => {
    const eventWithoutLink = {
      title: 'Evento Sem Link de Inscrição',
      description: 'Descrição completa',
      type: 'palestra' as const,
      date: '2026-12-10',
      time: '20:00',
      location: 'Sede Pampulha',
      instructor: undefined,
      registrationUrl: undefined,
      isFree: true,
    };

    const saved = await saveEvent(eventWithoutLink);
    expect(saved.id).toBeDefined();
    expect(saved.title).toBe(eventWithoutLink.title);
    expect(saved.registrationUrl).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(saved, 'registrationUrl')).toBe(false);

    const fetched = await getEventById(saved.id);
    expect(fetched).not.toBeNull();
    expect(fetched?.title).toBe(eventWithoutLink.title);
    expect(fetched?.registrationUrl).toBeUndefined();
  });

  it('permite deletar um evento', async () => {
    const events = await getEvents();
    const toDelete = events[0]!;

    await deleteEvent(toDelete.id);

    const found = await getEventById(toDelete.id);
    expect(found).toBeNull();
  });

  it('quando conectado ao Firestore e coleção estiver vazia, retorna lista vazia e limpa cache local sem reenviar dados antigos', async () => {
    vi.mocked(firebaseService.getFirestoreDb).mockReturnValue({} as any);
    vi.mocked(firestore.getDocs).mockResolvedValue({
      forEach: (cb: (doc: any) => void) => {
        // Simula apenas documento interno __presentation_config__ na coleção events
        cb({ id: '__presentation_config__', data: () => ({ isActive: true }) });
      },
    } as any);

    const events = await getEvents();

    expect(events).toEqual([]);
    expect(firestore.setDoc).not.toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem('pampulha_events') || 'null')).toEqual([]);
  });

  it('quando conectado ao Firestore e consulta falhar sem cache prévio, não recria eventos de demonstração', async () => {
    localStorage.clear();
    vi.mocked(firebaseService.getFirestoreDb).mockReturnValue({} as any);
    vi.mocked(firestore.getDocs).mockRejectedValue(new Error('network-error'));

    const events = await getEvents();

    expect(events).toEqual([]);
  });
});
