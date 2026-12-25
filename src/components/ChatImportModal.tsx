import React, { useRef, useState } from 'react';
import { CheckCircle2, FileJson, Trash2, Upload, X } from 'lucide-react';
import type { ImportedAiStats } from '../types/universe';
import {
  parseChatHistoryJson,
  SAMPLE_EXPORT_TEMPLATE,
} from '../utils/chatImportParser';

interface ChatImportModalProps {
  open: boolean;
  onClose: () => void;
  currentStats: ImportedAiStats;
  onImportSuccess: (stats: ImportedAiStats) => void;
  onClearStats: () => void;
}

export const ChatImportModal: React.FC<ChatImportModalProps> = ({
  open,
  onClose,
  currentStats,
  onImportSuccess,
  onClearStats,
}) => {
  const [jsonText, setJsonText] = useState('');
  const [sourceHint, setSourceHint] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setJsonText(reader.result);
        setErrorMsg(null);
      }
    };
    reader.readAsText(file);
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = parseChatHistoryJson(
      jsonText,
      sourceHint.trim() ? sourceHint.trim() : undefined,
    );
    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }
    setErrorMsg(null);
    onImportSuccess(result.stats);
    onClose();
  };

  const handleLoadSample = () => {
    setJsonText(SAMPLE_EXPORT_TEMPLATE);
    setSourceHint('');
    setErrorMsg(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
    >
      <div className="cosmic-panel w-full max-w-xl rounded-2xl p-6 text-slate-200 max-h-[90vh] overflow-y-auto cosmic-scroll">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-sky-300/10">
          <div>
            <h2
              id="import-modal-title"
              className="font-display text-lg font-semibold text-slate-100"
            >
              Import AI Chat History
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Runs locally in your browser. Supports ChatGPT <code className="text-sky-300">conversations.json</code>, Claude exports, or structured JSON archives.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import dialog"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {currentStats.totalConversations !== null && (
          <div className="mt-4 rounded-xl bg-sky-500/10 border border-sky-400/25 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs">
              <CheckCircle2 className="w-4 h-4 text-sky-300 shrink-0" />
              <div>
                <span className="font-medium text-slate-100">
                  {currentStats.totalConversations} conversations currently loaded
                </span>
                <span className="text-slate-400 ml-2">
                  ({currentStats.sourceLabel})
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClearStats();
                setJsonText('');
                setErrorMsg(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-200 bg-rose-500/15 border border-rose-400/25 rounded-lg hover:bg-rose-500/25 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Imported Data</span>
            </button>
          </div>
        )}

        <form onSubmit={handleImportSubmit} className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="sr-only"
              id="chat-json-file"
            />
            <label
              htmlFor="chat-json-file"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-sky-100 bg-sky-500/15 border border-sky-400/30 rounded-lg hover:bg-sky-500/25 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
              <span>Choose JSON File</span>
            </label>

            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800/70 border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5 text-indigo-300" aria-hidden="true" />
              <span>Load Sample Archive</span>
            </button>
          </div>

          <div>
            <label
              htmlFor="source-select"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Source Override (Optional)
            </label>
            <select
              id="source-select"
              value={sourceHint}
              onChange={(e) => setSourceHint(e.target.value)}
              className="w-full rounded-lg bg-[#050914] border border-slate-700/80 px-3 py-2 text-xs text-slate-100 focus:border-sky-400 focus:outline-none"
            >
              <option value="">Auto-detect from JSON entries</option>
              <option value="ChatGPT">ChatGPT</option>
              <option value="Claude">Claude</option>
              <option value="Google Gemini">Google Gemini</option>
              <option value="Codex">Codex</option>
              <option value="Google Antigravity">Google Antigravity</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="json-textarea"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Paste JSON Export Content
            </label>
            <textarea
              id="json-textarea"
              rows={7}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='Paste JSON array or { "conversations": [...] } here...'
              className="w-full rounded-lg bg-[#050914] border border-slate-700/80 p-3 font-mono-tabular text-xs text-slate-200 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg bg-rose-500/15 border border-rose-400/30 px-3.5 py-2.5 text-xs text-rose-200"
            >
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-slate-950 bg-sky-300 hover:bg-sky-200 rounded-lg transition-colors cursor-pointer"
            >
              Import &amp; Sync Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
