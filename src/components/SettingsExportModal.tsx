import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useLearningStore } from '../store/useLearningStore';
import { t } from '../data/i18n';

interface SettingsExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsExportModal: React.FC<SettingsExportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const language = useLearningStore((s) => s.language);
  const aiConfig = useLearningStore((s) => s.aiConfig);
  const updateAiConfig = useLearningStore((s) => s.updateAiConfig);
  const exportSnapshotJson = useLearningStore((s) => s.exportSnapshotJson);
  const resetAllProgress = useLearningStore((s) => s.resetAllProgress);

  const [enabled, setEnabled] = useState(aiConfig.enabled);
  const [provider, setProvider] = useState<'gemini' | 'openai_compatible'>(aiConfig.provider);
  const [apiKey, setApiKey] = useState(aiConfig.apiKey);
  const [endpoint, setEndpoint] = useState(aiConfig.endpoint);
  const [model, setModel] = useState(aiConfig.model);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!isOpen) return null;

  const dict = t(language);

  const handleSaveAi = (e: React.FormEvent) => {
    e.preventDefault();
    updateAiConfig({
      enabled,
      provider,
      apiKey: apiKey.trim(),
      endpoint: endpoint.trim(),
      model: model.trim() || (provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini'),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleDownloadJson = () => {
    const json = exportSnapshotJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hkdse-math-progress-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportSnapshotJson());
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // Fallback for non-clipboard contexts
      handleDownloadJson();
    }
  };

  const handleConfirmReset = () => {
    resetAllProgress();
    setConfirmingReset(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16202A]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="paper-card animate-fade-slide max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E1D9] pb-4">
          <div>
            <h2 id="settings-modal-title" className="text-lg font-extrabold text-[#16202A]">
              {dict.settingsTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">{dict.settingsSubtitle}</p>
          </div>
          <button
            id="close-settings-modal"
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F0EFE9] hover:text-[#16202A] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Section 1: Teacher JSON Export & Reset */}
        <section className="mt-5 rounded-xl border border-[#E4E1D9] bg-[#F7F6F2] p-4">
          <h3 className="text-sm font-bold text-[#16202A]">{dict.teacherExportTitle}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">{dict.teacherExportDesc}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              id="export-json-btn"
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#16202A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{dict.exportJsonBtn}</span>
            </button>
            <button
              id="copy-json-btn"
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4E1D9] bg-white px-3.5 py-2 text-xs font-semibold text-[#16202A] hover:border-[#16202A] transition-colors cursor-pointer"
            >
              {copiedNotice ? (
                <Check className="h-3.5 w-3.5 text-[#0F766E]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedNotice ? dict.copiedSuccess : dict.copyJsonBtn}</span>
            </button>
            {!confirmingReset && (
              <button
                id="reset-progress-trigger"
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs font-semibold text-[#BE123C] hover:bg-[#FFE4E6] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{dict.resetProgressBtn}</span>
              </button>
            )}
          </div>

          {confirmingReset && (
            <div className="mt-3 rounded-xl border border-[#FECDD3] bg-white p-3 text-xs">
              <p className="font-semibold text-[#BE123C]">{dict.resetConfirmText}</p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  id="confirm-reset-btn"
                  type="button"
                  onClick={handleConfirmReset}
                  className="rounded-lg bg-[#BE123C] px-3 py-1.5 font-bold text-white hover:bg-[#9F1239] cursor-pointer"
                >
                  {dict.confirmResetBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-lg border border-[#E4E1D9] px-3 py-1.5 font-semibold text-[#475569] hover:bg-[#F7F6F2] cursor-pointer"
                >
                  {dict.cancelBtn}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Section 2: Optional External LLM Tutor Adapter */}
        <form onSubmit={handleSaveAi} className="mt-5 space-y-3.5">
          <div className="flex items-start gap-2">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
            <div>
              <h3 className="text-sm font-bold text-[#16202A]">{dict.aiSectionTitle}</h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">{dict.aiSectionDesc}</p>
            </div>
          </div>

          <label className="flex items-center gap-2.5 rounded-xl border border-[#E4E1D9] bg-[#F7F6F2] px-3.5 py-2.5 text-xs font-semibold text-[#16202A] cursor-pointer">
            <input
              id="ai-enabled-checkbox"
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#0F766E]"
            />
            <span>{dict.aiEnabledLabel}</span>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                {dict.aiProviderLabel}
              </label>
              <select
                value={provider}
                onChange={(e) => {
                  const next = e.target.value as 'gemini' | 'openai_compatible';
                  setProvider(next);
                  setModel(next === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini');
                }}
                className="mt-1 w-full rounded-xl border border-[#E4E1D9] bg-white px-3 py-2 text-xs font-medium text-[#16202A] focus:border-[#0F766E] focus:outline-none"
              >
                <option value="gemini">Google Gemini REST API</option>
                <option value="openai_compatible">OpenAI-Compatible Chat API</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                {dict.aiModelLabel}
              </label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini'}
                className="mt-1 w-full rounded-xl border border-[#E4E1D9] bg-white px-3 py-2 font-mono-math text-xs text-[#16202A] focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              {dict.aiApiKeyLabel}
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Optional — leave blank for 100% offline Socratic tutor"
              autoComplete="off"
              className="mt-1 w-full rounded-xl border border-[#E4E1D9] bg-white px-3 py-2 font-mono-math text-xs text-[#16202A] focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          {provider === 'openai_compatible' && (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                {dict.aiEndpointLabel}
              </label>
              <input
                type="url"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                placeholder="https://api.openai.com/v1/chat/completions"
                className="mt-1 w-full rounded-xl border border-[#E4E1D9] bg-white px-3 py-2 font-mono-math text-xs text-[#16202A] focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center gap-2 rounded-xl bg-[#ECFDF5] px-3 py-2 text-[11px] font-medium text-[#0F766E]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{dict.aiOfflineNote}</span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E4E1D9] px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F7F6F2] cursor-pointer"
            >
              {dict.closeBtn}
            </button>
            <button
              id="save-ai-settings-btn"
              type="submit"
              className="rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-bold text-white hover:bg-[#115E59] cursor-pointer"
            >
              {savedNotice ? dict.settingsSaved : dict.saveSettingsBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
