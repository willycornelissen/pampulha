import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  MessageCircle,
  Save,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  PresentationConfig,
  PresentationRegistration,
} from '../../types/presentation';
import { isFirestorePermissionError } from '../../services/presentationService';

interface PresentationAdminTabProps {
  config: PresentationConfig;
  registrations: PresentationRegistration[];
  onSaveConfig: (
    data: Omit<PresentationConfig, 'id' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteRegistration: (id: string) => Promise<void>;
  onPreviewLanding?: () => void;
}

const toConfigFormState = (
  config: PresentationConfig
): Omit<PresentationConfig, 'id' | 'updatedAt'> => ({
  isActive: config.isActive,
  eyebrow: config.eyebrow,
  courseTitle: config.courseTitle,
  bannerHeadline: config.bannerHeadline,
  description: config.description,
  dateLabel: config.dateLabel,
  formatLabel: config.formatLabel,
  locationName: config.locationName,
  locationAddress: config.locationAddress,
  investmentLabel: config.investmentLabel,
  ctaLabel: config.ctaLabel,
});

const sanitizeWhatsappDigits = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('55') ? digits : `55${digits}`;
};

export const PresentationAdminTab: React.FC<PresentationAdminTabProps> = ({
  config,
  registrations,
  onSaveConfig,
  onDeleteRegistration,
  onPreviewLanding,
}) => {
  const [formState, setFormState] = useState<
    Omit<PresentationConfig, 'id' | 'updatedAt'>
  >(() => toConfigFormState(config));
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    isPermission?: boolean;
  } | null>(null);

  useEffect(() => {
    setFormState(toConfigFormState(config));
  }, [config]);

  const persistConfig = async (
    nextState: Omit<PresentationConfig, 'id' | 'updatedAt'>,
    successMessage: string
  ) => {
    setIsSaving(true);
    setFeedback(null);
    try {
      await onSaveConfig(nextState);
      setFeedback({ type: 'success', message: successMessage });
    } catch (err: any) {
      setFormState(toConfigFormState(config));
      const isPermission = isFirestorePermissionError(err);
      setFeedback({
        type: 'error',
        isPermission,
        message:
          err?.message || 'Não foi possível salvar as configurações do destaque.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async () => {
    const nextActive = !formState.isActive;
    const nextState = { ...formState, isActive: nextActive };
    setFormState(nextState);
    await persistConfig(
      nextState,
      nextActive
        ? 'Destaque sazonal ativado na página principal e no menu.'
        : 'Destaque sazonal ocultado da página principal (fora de temporada).'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistConfig(
      formState,
      'Configurações da Aula de Apresentação salvas com sucesso.'
    );
  };

  const handleDeleteRegClick = async (id: string, name: string) => {
    if (window.confirm(`Deseja excluir a inscrição de "${name}"?`)) {
      await onDeleteRegistration(id);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Data Inscricao', 'Nome', 'E-mail', 'WhatsApp', 'Edicao'];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = registrations.map((r) => [
      escapeCell(new Date(r.createdAt).toLocaleString('pt-BR')),
      escapeCell(r.name),
      escapeCell(r.email),
      escapeCell(r.whatsapp),
      escapeCell(r.eventDateLabel),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inscritos-aula-apresentacao-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Chave Sazonal Principal */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles
              className="w-4 h-4 text-[#f39300]"
              aria-hidden="true"
            />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Controle Sazonal — Aula de Apresentação
            </h3>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                formState.isActive
                  ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {formState.isActive
                ? 'Visível no Banner da Capa'
                : 'Oculto (Fora de Temporada)'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
            Ative esta chave apenas nas épocas de abertura de nova turma (2 a 3
            vezes ao ano). Quando desligada, o banner de divulgação some
            automaticamente da tela inicial.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {onPreviewLanding && (
            <button
              type="button"
              onClick={onPreviewLanding}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Visualizar Landing Page</span>
            </button>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={formState.isActive}
            aria-label="Exibir destaque na tela principal"
            disabled={isSaving}
            onClick={handleToggleActive}
            className={`relative inline-flex h-8 w-14 items-center rounded-full border transition-colors cursor-pointer disabled:opacity-60 ${
              formState.isActive
                ? 'bg-[#086357] border-[#064e44]'
                : 'bg-slate-300 dark:bg-slate-700 border-slate-400 dark:border-slate-600'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                formState.isActive ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-xl border text-xs space-y-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </div>

          {feedback.isPermission && (
            <div className="pt-1 space-y-1.5 text-[11px] text-rose-900 dark:text-rose-200/90">
              <p>
                Adicione estas regras em{' '}
                <strong>Firebase Console &rarr; Firestore Database &rarr; Regras</strong>:
              </p>
              <pre className="p-2.5 rounded-lg bg-slate-900 text-slate-100 overflow-x-auto font-mono text-[10px] leading-relaxed">
{`match /presentation/{docId} {
  allow read: if true;
  allow write: if request.auth != null;
}
match /presentation_registrations/{regId} {
  allow create: if true;
  allow read, delete: if request.auth != null;
}`}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Formulário de Conteúdo do Destaque e Landing Page */}
      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            Dados da Edição Atual
          </h4>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Atualiza a manchete da capa e a página de inscrição
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1">
            <label
              htmlFor="pres-eyebrow"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Selo da Manchete
            </label>
            <input
              id="pres-eyebrow"
              type="text"
              value={formState.eyebrow}
              onChange={(e) =>
                setFormState((s) => ({ ...s, eyebrow: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pres-course-title"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Nome do Curso
            </label>
            <input
              id="pres-course-title"
              type="text"
              value={formState.courseTitle}
              onChange={(e) =>
                setFormState((s) => ({ ...s, courseTitle: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pres-headline"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Chamada Principal
            </label>
            <input
              id="pres-headline"
              type="text"
              value={formState.bannerHeadline}
              onChange={(e) =>
                setFormState((s) => ({ ...s, bannerHeadline: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pres-date-label"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Data e Horário
            </label>
            <input
              id="pres-date-label"
              type="text"
              value={formState.dateLabel}
              onChange={(e) =>
                setFormState((s) => ({ ...s, dateLabel: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pres-location-name"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Nome do Local
            </label>
            <input
              id="pres-location-name"
              type="text"
              value={formState.locationName}
              onChange={(e) =>
                setFormState((s) => ({ ...s, locationName: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pres-location-address"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Endereço Completo
            </label>
            <input
              id="pres-location-address"
              type="text"
              value={formState.locationAddress}
              onChange={(e) =>
                setFormState((s) => ({ ...s, locationAddress: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pres-format"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Formato
            </label>
            <input
              id="pres-format"
              type="text"
              value={formState.formatLabel}
              onChange={(e) =>
                setFormState((s) => ({ ...s, formatLabel: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="pres-cta-label"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Texto do Botão (CTA)
            </label>
            <input
              id="pres-cta-label"
              type="text"
              value={formState.ctaLabel}
              onChange={(e) =>
                setFormState((s) => ({ ...s, ctaLabel: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label
              htmlFor="pres-investment"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Investimento / Condição de Entrada
            </label>
            <input
              id="pres-investment"
              type="text"
              value={formState.investmentLabel}
              onChange={(e) =>
                setFormState((s) => ({ ...s, investmentLabel: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label
              htmlFor="pres-description"
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              Descrição / Convite
            </label>
            <textarea
              id="pres-description"
              rows={3}
              value={formState.description}
              onChange={(e) =>
                setFormState((s) => ({ ...s, description: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#086357] hover:bg-[#009485] disabled:opacity-60 text-white shadow-md shadow-[#086357]/20 transition-all cursor-pointer"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Salvar Configurações</span>
          </button>
        </div>
      </form>

      {/* Lista de Inscritos */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Users className="w-4 h-4 text-[#086357] dark:text-[#5eead4]" aria-hidden="true" />
            <span>Inscritos na Aula de Apresentação ({registrations.length})</span>
          </h4>

          {registrations.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exportar CSV</span>
            </button>
          )}
        </div>

        {registrations.length === 0 ? (
          <div className="text-center py-10 bg-white dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs shadow-sm">
            Nenhuma inscrição recebida ainda pela landing page.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 shadow-sm">
            <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th scope="col" className="px-4 py-3">Data</th>
                  <th scope="col" className="px-4 py-3">Nome</th>
                  <th scope="col" className="px-4 py-3">E-mail</th>
                  <th scope="col" className="px-4 py-3">WhatsApp</th>
                  <th scope="col" className="px-4 py-3">Edição</th>
                  <th scope="col" className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                {registrations.map((reg) => {
                  const waDigits = sanitizeWhatsappDigits(reg.whatsapp);
                  return (
                    <tr
                      key={reg.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {new Date(reg.createdAt).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {reg.name}
                      </td>
                      <td className="px-4 py-3">{reg.email}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {waDigits ? (
                          <a
                            href={`https://wa.me/${waDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#086357] dark:text-[#5eead4] hover:underline font-medium"
                          >
                            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{reg.whatsapp}</span>
                          </a>
                        ) : (
                          reg.whatsapp
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                        {reg.eventDateLabel}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleDeleteRegClick(reg.id, reg.name)}
                          aria-label={`Excluir inscrição: ${reg.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
