export type UniverseMode =
  | 'cortex'
  | 'andromeda'
  | 'genome'
  | 'oracle'
  | 'singularity';

export type NavSection =
  | 'home'
  | 'about'
  | 'projects'
  | 'journey'
  | 'achievements'
  | 'contact';

export type ColorPaletteId = 'ice-cyan' | 'violet-nebula' | 'solar-cobalt';

export interface ModeMeta {
  id: UniverseMode;
  label: string;
  shapeName: string;
  subtitle: string;
  description: string;
  accentHex: string;
}

export interface AiToolExploration {
  id: string;
  name: string;
  role: string;
  colorHex: string;
  statusNote: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  status: 'Concept' | 'Prototype' | 'In Development' | 'Hackathon Build';
  planetColor: string;
  accentColor: string;
  orbitRadius: number;
  orbitSpeed: number;
  hasRing?: boolean;
  githubUrl?: string;
  liveDemoUrl?: string;
  screenshotUrl?: string;
}

export interface JourneyMilestone {
  id: string;
  phase: string;
  title: string;
  summary: string;
  focusTag: string;
}

export interface TechTool {
  id: string;
  name: string;
  category: 'Core Web' | '3D & UI' | 'Backend & Tools' | 'AI Ecosystem';
  orbitRing: 1 | 2 | 3;
  angleDeg: number;
  color: string;
}

export interface AmbitionNode {
  id: string;
  title: string;
  horizon: string;
  description: string;
  coordinates: string;
}

export interface ImportedAiStats {
  totalConversations: number | null;
  importantConversations: number | null;
  sharedProjects: number | null;
  toolCounts: Record<string, number>;
  sourceLabel: string | null;
  importedAt: string | null;
}

export interface FloatingCalloutAnchor {
  id: string;
  title: string;
  subtitle: string;
  localPos: [number, number, number];
  targetSection?: NavSection;
  targetProjectId?: string;
}
