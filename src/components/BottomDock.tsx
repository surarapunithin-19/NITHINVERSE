import React, { useMemo, useState } from 'react';
import {
  Palette,
  Search,
  Sparkles,
  SplitSquareHorizontal,
  X,
} from 'lucide-react';
import {
  COLOR_PALETTES,
  PROJECTS_UNIVERSE,
  TECHNOLOGY_UNIVERSE,
  UNIVERSE_MODES,
} from '../data/nithinData';
import type { ColorPaletteId, NavSection, UniverseMode } from '../types/universe';

interface BottomDockProps {
  activeMode: UniverseMode;
  onSelectMode: (mode: UniverseMode) => void;
  splitApart: boolean;
  onToggleSplit: () => void;
  onTriggerGrow: () => void;
  paletteId: ColorPaletteId;
  onCyclePalette: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onJumpToSection: (section: NavSection, projectId?: string) => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeMode,
  onSelectMode,
  splitApart,
  onToggleSplit,
  onTriggerGrow,
  paletteId,
  onCyclePalette,
  searchQuery,
  onSearchChange,
  onJumpToSection,
}) => {
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const activeModeMeta =
    UNIVERSE_MODES.find((m) => m.id === activeMode) || UNIVERSE_MODES[0];
  const activePalette =
    COLOR_PALETTES.find((p) => p.id === paletteId) || COLOR_PALETTES[0];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: {
      id: string;
      label: string;
      meta: string;
      action: () => void;
    }[] = [];

    UNIVERSE_MODES.forEach((m) => {
      if (
        m.label.toLowerCase().includes(q) ||
        m.shapeName.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q)
      ) {
        results.push({
          id: `mode-${m.id}`,
          label: `${m.label} Mode`,
          meta: m.shapeName,
          action: () => {
            onSelectMode(m.id);
            onJumpToSection('home');
          },
        });
      }
    });

    PROJECTS_UNIVERSE.forEach((p) => {
      if (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q))
      ) {
        results.push({
          id: `proj-${p.id}`,
          label: p.name,
          meta: `Project · ${p.status}`,
          action: () => onJumpToSection('projects', p.id),
        });
      }
    });

    TECHNOLOGY_UNIVERSE.forEach((t) => {
      if (t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) {
        results.push({
          id: `tech-${t.id}`,
          label: t.name,
          meta: `Tool · ${t.category}`,
          action: () => onJumpToSection('journey'),
        });
      }
    });

    return results.slice(0, 6);
  }, [searchQuery, onSelectMode, onJumpToSection]);

  return (
    <div className="fixed bottom-3 sm:bottom-5 left-3 right-3 sm:left-5 sm:right-5 z-20 pointer-events-none">
      {/* Compact Mobile Search Bar when toggled */}
      {mobileSearchOpen && (
        <div className="md:hidden pointer-events-auto mb-2 relative">
          {searchResults.length > 0 && (
            <div className="cosmic-panel absolute bottom-full mb-2 left-0 right-0 rounded-xl p-1.5 space-y-0.5">
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.action();
                    setMobileSearchOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left hover:bg-sky-500/15 transition-colors cursor-pointer"
                >
                  <span className="text-xs font-medium text-slate-100 truncate">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-sky-300/80 whitespace-nowrap shrink-0">
                    {item.meta}
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="cosmic-panel rounded-xl flex items-center gap-2 px-3 py-2">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Explore nodes, projects, tools..."
              aria-label="Explore Surarapu Nithin's universe nodes, projects, and tools"
              className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setMobileSearchOpen(false);
              }}
              aria-label="Close search"
              className="text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1440px] flex flex-col lg:flex-row items-stretch lg:items-end justify-between gap-3">
        {/* Left-Center: 5 Interactive Modes + Scene Controls */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 px-1">
            <span className="font-medium text-sky-300">{activeModeMeta.shapeName}</span>
            <span aria-hidden="true">·</span>
            <span>{activeModeMeta.subtitle}</span>
          </div>

          <div className="bg-[#030714]/50 backdrop-blur-md border border-white/10 cosmic-scroll rounded-xl px-1.5 sm:px-2 py-1 sm:py-1.5 flex items-center gap-1 sm:gap-2 overflow-x-auto max-w-full">
            <div
              role="tablist"
              aria-label="Universe modes"
              className="flex items-center gap-0.5 sm:gap-1 shrink-0"
            >
              {UNIVERSE_MODES.map((m) => {
                const active = m.id === activeMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectMode(m.id)}
                    className={`relative px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'text-sky-200 bg-sky-500/15'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                    }`}
                  >
                    {m.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 left-2 right-2 h-[1.5px] bg-sky-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="h-4 w-[1px] bg-slate-700/60 mx-0.5 shrink-0" aria-hidden="true" />

            {/* 3D Experience Controls */}
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              <button
                type="button"
                onClick={onTriggerGrow}
                aria-label="Watch it grow"
                className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-sky-200 hover:bg-white/5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Replay particle growth wave"
              >
                <Sparkles className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span className="hidden sm:inline">Watch it grow</span>
              </button>

              <button
                type="button"
                onClick={onToggleSplit}
                aria-pressed={splitApart}
                aria-label="Split apart"
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  splitApart
                    ? 'text-sky-200 bg-sky-500/20 border border-sky-400/35'
                    : 'text-slate-300 hover:text-sky-200 hover:bg-white/5'
                }`}
                title="Expand or collapse particle hemispheres"
              >
                <SplitSquareHorizontal className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                <span className="hidden sm:inline">Split apart</span>
              </button>

              <button
                type="button"
                onClick={onCyclePalette}
                aria-label={`Color theme: ${activePalette.label}`}
                className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-sky-200 hover:bg-white/5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title={`Color theme: ${activePalette.label}`}
              >
                <Palette className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                <span className="hidden md:inline">{activePalette.label}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-pressed={mobileSearchOpen}
                aria-label="Toggle universe search"
                className={`md:hidden inline-flex items-center justify-center px-2 py-1.5 text-xs font-medium rounded-lg transition-colors shrink-0 cursor-pointer ${
                  mobileSearchOpen
                    ? 'text-sky-200 bg-sky-500/15'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                }`}
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Universe Search / Explorer Input (desktop + tablet; compact on Home) */}
        <div className="pointer-events-auto relative hidden md:block w-full lg:w-[290px]">
          {searchFocused && searchResults.length > 0 && (
            <div className="cosmic-panel absolute bottom-full mb-2 left-0 right-0 rounded-xl p-1.5 space-y-0.5">
              {searchResults.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    item.action();
                    setSearchFocused(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left hover:bg-sky-500/15 transition-colors cursor-pointer"
                >
                  <span className="text-xs font-medium text-slate-100 truncate">
                    {item.label}
                  </span>
                  <span className="text-[11px] text-sky-300/80 whitespace-nowrap shrink-0">
                    {item.meta}
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="cosmic-panel-light rounded-xl flex items-center gap-2 px-3 py-2">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
              placeholder="Explore nodes, projects, tools..."
              aria-label="Explore Surarapu Nithin's universe nodes, projects, and tools"
              className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear universe search"
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
