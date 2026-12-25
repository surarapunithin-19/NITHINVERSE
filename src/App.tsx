import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { AiActivityPanel } from './components/AiActivityPanel';
import { BottomDock } from './components/BottomDock';
import { ChatImportModal } from './components/ChatImportModal';
import { FloatingLabels } from './components/FloatingLabels';
import { LoadingIntro } from './components/LoadingIntro';
import { TopNav } from './components/TopNav';
import { COLOR_PALETTES, UNIVERSE_MODES } from './data/nithinData';
import { UniverseCanvas } from './three/UniverseCanvas';
import type {
  ColorPaletteId,
  FloatingCalloutAnchor,
  ImportedAiStats,
  NavSection,
  UniverseMode,
} from './types/universe';
import { cosmicAudio } from './utils/ambientAudio';
import {
  clearImportedAiStats,
  loadImportedAiStats,
  saveImportedAiStats,
} from './utils/chatImportParser';
import { getModeCalloutAnchors } from './utils/particleShapes';

const AboutSection = lazy(() =>
  import('./components/sections/AboutSection').then((m) => ({ default: m.AboutSection })),
);
const ProjectsSection = lazy(() =>
  import('./components/sections/ProjectsSection').then((m) => ({ default: m.ProjectsSection })),
);
const JourneySection = lazy(() =>
  import('./components/sections/JourneySection').then((m) => ({ default: m.JourneySection })),
);
const AchievementsSection = lazy(() =>
  import('./components/sections/AchievementsSection').then((m) => ({
    default: m.AchievementsSection,
  })),
);
const ContactSection = lazy(() =>
  import('./components/sections/ContactSection').then((m) => ({ default: m.ContactSection })),
);

export default function App() {
  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [showIntro, setShowIntro] = useState(!autostart);
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [activeMode, setActiveMode] = useState<UniverseMode>('cortex');
  const [paletteId, setPaletteId] = useState<ColorPaletteId>('ice-cyan');
  const [splitApart, setSplitApart] = useState(false);
  const [growTrigger, setGrowTrigger] = useState(0);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [panelCollapsed, setPanelCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [importedStats, setImportedStats] = useState<ImportedAiStats>(() =>
    loadImportedAiStats(),
  );
  const [reducedMotion, setReducedMotion] = useState(false);

  const calloutRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lineRefs = useRef<Record<string, SVGLineElement | null>>({});
  const dotRefs = useRef<Record<string, SVGCircleElement | null>>({});

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handleEnterUniverse = useCallback(() => {
    setShowIntro(false);
    setBurstTrigger((n) => n + 1);
  }, []);

  const handleToggleGlobalMute = useCallback(() => {
    const nextMuted = cosmicAudio.toggleMute();
    setIsMuted(nextMuted);
  }, []);

  const handleSelectMode = useCallback((nextMode: UniverseMode) => {
    setActiveMode(nextMode);
    const idx = UNIVERSE_MODES.findIndex((m) => m.id === nextMode);
    if (idx >= 0) {
      cosmicAudio.playModeChime(idx);
    }
  }, []);

  const handleSelectSection = useCallback(
    (section: NavSection, projectId?: string) => {
      setActiveSection(section);
      if (projectId) {
        setSelectedProjectId(projectId);
      }
      // Harmonize the 3D background universe with the active section
      if (section === 'projects') {
        setActiveMode('andromeda');
      } else if (section === 'journey') {
        setActiveMode('genome');
      } else if (section === 'achievements') {
        setActiveMode('oracle');
      } else if (section === 'contact') {
        setActiveMode('singularity');
      } else if (section === 'about') {
        setActiveMode('cortex');
      }
    },
    [],
  );

  // Keyboard shortcuts: 1-5 switch universe modes on Home, Escape returns Home/closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'Escape') {
        if (importModalOpen) {
          setImportModalOpen(false);
        } else if (activeSection !== 'home') {
          setActiveSection('home');
        }
        return;
      }
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < UNIVERSE_MODES.length) {
        handleSelectMode(UNIVERSE_MODES[idx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSection, importModalOpen, handleSelectMode]);

  const handleCyclePalette = () => {
    const idx = COLOR_PALETTES.findIndex((p) => p.id === paletteId);
    const next = COLOR_PALETTES[(idx + 1) % COLOR_PALETTES.length];
    setPaletteId(next.id);
  };

  const handleImportSuccess = (stats: ImportedAiStats) => {
    saveImportedAiStats(stats);
    setImportedStats(stats);
  };

  const handleClearStats = () => {
    const empty = clearImportedAiStats();
    setImportedStats(empty);
  };

  const calloutAnchors = useMemo(
    () => getModeCalloutAnchors(activeMode, importedStats.toolCounts),
    [activeMode, importedStats.toolCounts],
  );

  const handleSelectAnchor = (anchor: FloatingCalloutAnchor) => {
    if (anchor.targetSection) {
      handleSelectSection(anchor.targetSection, anchor.targetProjectId);
    }
  };

  return (
    <div
      className="relative min-h-[100dvh] bg-[#02040a] text-slate-100"
      data-universe-mode={activeMode}
      data-active-section={activeSection}
    >
      {/* Persistent 3D Particle Brain & Cosmic Universe Stage */}
      <UniverseCanvas
        mode={activeMode}
        paletteId={paletteId}
        splitApart={splitApart}
        growTrigger={growTrigger}
        burstTrigger={burstTrigger}
        searchQuery={searchQuery}
        reducedMotion={reducedMotion}
        anchors={calloutAnchors}
        calloutRefs={calloutRefs}
        lineRefs={lineRefs}
        dotRefs={dotRefs}
      />

      {/* Always-visible Global Mute / Unmute Button (visible on intro + all views) */}
      <button
        type="button"
        onClick={handleToggleGlobalMute}
        aria-pressed={isMuted}
        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
        title={isMuted ? 'Unmute audio' : 'Mute audio'}
        className={`fixed top-2.5 right-3 sm:right-4 z-[60] inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors cursor-pointer ${
          isMuted
            ? 'bg-rose-500/15 border-rose-400/40 text-rose-200 hover:bg-rose-500/25'
            : 'bg-[#060c1f]/90 border-sky-400/30 text-sky-200 hover:bg-sky-500/20 hover:border-sky-300/50'
        }`}
      >
        {isMuted ? (
          <VolumeX className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Volume2 className="w-4 h-4" aria-hidden="true" />
        )}
      </button>

      {/* Cinematic Loading Screen */}
      <LoadingIntro visible={showIntro} onEnter={handleEnterUniverse} />

      {/* Top Glass Navigation */}
      <TopNav
        activeSection={activeSection}
        onSelectSection={(sec) => handleSelectSection(sec)}
        onOpenImport={() => setImportModalOpen(true)}
        hasImportedData={importedStats.totalConversations !== null}
      />

      {/* Home Stage HUD: Left AI Activity Dashboard + Floating 3D Node Callouts */}
      {activeSection === 'home' && !showIntro && (
        <>
          <AiActivityPanel
            collapsed={panelCollapsed}
            onToggleCollapse={() => setPanelCollapsed((c) => !c)}
            importedStats={importedStats}
            onOpenImport={() => setImportModalOpen(true)}
          />

          <FloatingLabels
            anchors={calloutAnchors}
            visible={
              activeSection === 'home' &&
              (typeof window === 'undefined' || window.innerWidth >= 768 || panelCollapsed)
            }
            searchQuery={searchQuery}
            calloutRefs={calloutRefs}
            lineRefs={lineRefs}
            dotRefs={dotRefs}
            onSelectAnchor={handleSelectAnchor}
          />
        </>
      )}

      {/* Main Section Views (Lazy Loaded) */}
      <main className="relative z-10 pointer-events-none">
        {activeSection !== 'home' && (
          <div className="pointer-events-auto">
            <Suspense
              fallback={
                <div className="pt-32 text-center text-xs font-mono-tabular text-sky-300">
                  Loading cosmic sector...
                </div>
              }
            >
              <AnimatePresence mode="wait">
                {activeSection === 'about' && (
                  <AboutSection key="about" onNavigate={(s) => handleSelectSection(s)} />
                )}
                {activeSection === 'projects' && (
                  <ProjectsSection key="projects" initialProjectId={selectedProjectId} />
                )}
                {activeSection === 'journey' && <JourneySection key="journey" />}
                {activeSection === 'achievements' && <AchievementsSection key="achievements" />}
                {activeSection === 'contact' && <ContactSection key="contact" />}
              </AnimatePresence>
            </Suspense>
          </div>
        )}
      </main>

      {/* Bottom Mode Switcher & Universe Explorer Dock (Home Stage) */}
      {!showIntro && activeSection === 'home' && (
        <BottomDock
          activeMode={activeMode}
          onSelectMode={(mode) => {
            handleSelectMode(mode);
          }}
          splitApart={splitApart}
          onToggleSplit={() => setSplitApart((s) => !s)}
          onTriggerGrow={() => setGrowTrigger((n) => n + 1)}
          paletteId={paletteId}
          onCyclePalette={handleCyclePalette}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onJumpToSection={handleSelectSection}
        />
      )}

      {/* Real JSON Chat History Import Modal */}
      <ChatImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        currentStats={importedStats}
        onImportSuccess={handleImportSuccess}
        onClearStats={handleClearStats}
      />
    </div>
  );
}
