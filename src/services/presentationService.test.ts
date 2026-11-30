import { describe, it, expect, beforeEach } from 'vitest';
import {
  DEFAULT_PRESENTATION_CONFIG,
  getPresentationConfig,
  savePresentationConfig,
  getRegistrations,
  submitRegistration,
  deleteRegistration,
  resetPresentationToDefault,
  isFirestorePermissionError,
} from './presentationService';

describe('presentationService', () => {
  beforeEach(() => {
    localStorage.clear();
    resetPresentationToDefault();
  });

  it('retorna a configuração padrão inicial da Aula de Apresentação', async () => {
    const config = await getPresentationConfig();
    expect(config.isActive).toBe(true);
    expect(config.courseTitle).toBe('Filosofia para Viver');
    expect(config.dateLabel).toContain('27 de janeiro de 2027');
  });

  it('salva alterações de configuração sazonal (ex.: desativar destaque e mudar data)', async () => {
    const updated = await savePresentationConfig({
      ...DEFAULT_PRESENTATION_CONFIG,
      isActive: false,
      dateLabel: '15 de agosto de 2027, às 19h30',
    });

    expect(updated.isActive).toBe(false);
    expect(updated.dateLabel).toBe('15 de agosto de 2027, às 19h30');

    const loaded = await getPresentationConfig();
    expect(loaded.isActive).toBe(false);
    expect(loaded.dateLabel).toBe('15 de agosto de 2027, às 19h30');
  });

  it('registra nova inscrição válida e lista em ordem decrescente', async () => {
    const result = await submitRegistration({
      name: 'Maria Clara',
      email: 'maria@exemplo.com',
      whatsapp: '(31) 99999-8888',
      eventDateLabel: '27 de janeiro de 2027, às 19h30',
    });

    expect(result.registration.id).toMatch(/^reg-/);
    expect(result.registration.name).toBe('Maria Clara');
    expect(result.syncedToCloud).toBe(false);

    const list = await getRegistrations();
    expect(list).toHaveLength(1);
    expect(list[0]!.email).toBe('maria@exemplo.com');
  });

  it('rejeita inscrição com dados inválidos', async () => {
    await expect(
      submitRegistration({
        name: '  ',
        email: 'invalido',
        whatsapp: '',
        eventDateLabel: '27 de janeiro de 2027, às 19h30',
      })
    ).rejects.toThrow(/preencha nome, e-mail válido e whatsapp/i);
  });

  it('permite excluir uma inscrição existente', async () => {
    const { registration } = await submitRegistration({
      name: 'João Pedro',
      email: 'joao@exemplo.com',
      whatsapp: '(31) 98888-7777',
      eventDateLabel: '27 de janeiro de 2027, às 19h30',
    });

    await deleteRegistration(registration.id);
    const list = await getRegistrations();
    expect(list).toHaveLength(0);
  });

  it('identifica erros de permissão do Firestore corretamente', () => {
    expect(isFirestorePermissionError({ code: 'permission-denied' })).toBe(true);
    expect(
      isFirestorePermissionError(new Error('Missing or insufficient permissions.'))
    ).toBe(true);
    expect(isFirestorePermissionError(new Error('Network timeout'))).toBe(false);
  });
});
