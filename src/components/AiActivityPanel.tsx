import React from 'react';
import { ChevronLeft, ChevronRight, Database, Upload } from 'lucide-react';
import { AI_TOOLS_EXPLORED, VERIFIED_BASE_STATS } from '../data/nithinData';
import type { ImportedAiStats } from '../types/universe';

interface AiActivityPanelProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  importedStats: ImportedAiStats;
  onOpenImport: () => void;
}

export const AiActivityPanel: React.FC<AiActivityPanelProps> = ({
  collapsed,
  onToggleCollapse,
  importedStats,
  onOpenImport,
}) => {
  const hasImported = importedStats.totalConversations !== null;

  return (
    <aside
      aria-label="AI Activity Dashboard"
      className="fixed left-3 sm:left-5 top-[72px] z-20 transition-transform duration-300 ease-out"
    >
      {collapsed ? (
        <button
          type="button"
          onClick={onToggleCollapse}
          className="cosmic-panel-light inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-sky-200 hover:border-sky-300/40 transition-colors cursor-pointer"
        >
          <Database className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
          <span>AI Activity</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        </button>
      ) : (
        <div className="bg-[#030714]/50 backdrop-blur-md border border-white/10 shadow-[0_12px_40px_rgba(2,6,23,0.5)] w-[min(296px,calc(100vw-24px))] rounded-xl p-4 text-slate-200 max-h-[calc(100dvh-150px)] overflow-y-auto cosmic-scroll">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h2 className="font-display text-sm font-semibold tracking-wide text-slate-100">
                AI Activity
              </h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Explored tools &amp; verified records
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse AI Activity panel"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* AI Tools Explored */}
          <div className="mt-3.5 space-y-2">
            <div className="text-[11px] font-medium text-slate-400 tracking-wide">
              AI Tools Explored
            </div>

            {AI_TOOLS_EXPLORED.map((tool) => {
              const importedCount = importedStats.toolCounts[tool.name];
              const displayRight =
                typeof importedCount === 'number'
                  ? `${importedCount}`
                  : tool.statusNote;

              return (
                <div
                  key={tool.id}
                  className="flex items-center justify-between gap-2 py-1 border-b border-slate-800/60 last:border-b-0 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: tool.colorHex }}
                    />
                    <span className="font-medium text-slate-100 truncate">
                      {tool.name}
                    </span>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-sky-300/90 shrink-0">
                    {displayRight}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Verified Honest Statistics */}
          <div className="mt-4 pt-3.5 border-t border-sky-300/10 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Total AI conversations</span>
              <span
                data-testid="stat-total-conversations"
                className="font-mono-tabular text-slate-200"
              >
                {hasImported ? importedStats.totalConversations : 'Not yet imported'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Projects</span>
              <span className="font-mono-tabular text-sky-300">
                {VERIFIED_BASE_STATS.projectsDisplay}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400 shrink-0">Hackathons</span>
              <span className="font-mono-tabular text-[11px] text-slate-200 whitespace-nowrap">
                {VERIFIED_BASE_STATS.hackathonsLabel}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Important conversations</span>
              <span
                data-testid="stat-important-conversations"
                className="font-mono-tabular text-slate-200"
              >
                {hasImported
                  ? importedStats.importantConversations
                  : 'Not yet imported'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-400">Shared projects</span>
              <span
                data-testid="stat-shared-projects"
                className="font-mono-tabular text-slate-200"
              >
                {hasImported ? importedStats.sharedProjects : 'Not yet imported'}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-sky-300/10">
            <p className="text-[11px] leading-relaxed text-slate-400">
              {hasImported
                ? `Loaded from ${importedStats.sourceLabel}. All counts reflect verified JSON entries.`
                : 'No fabricated metrics. Import a ChatGPT, Claude, or Gemini JSON export to populate real counts.'}
            </p>
            <button
              type="button"
              onClick={onOpenImport}
              className="mt-2.5 w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-sky-100 bg-sky-500/15 border border-sky-400/25 rounded-lg hover:bg-sky-500/25 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
              <span>{hasImported ? 'Update Chat Export' : 'Import Chat History'}</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
