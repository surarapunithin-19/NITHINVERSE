import type {
  AiToolExploration,
  AmbitionNode,
  ColorPaletteId,
  JourneyMilestone,
  ModeMeta,
  ProjectItem,
  TechTool,
} from '../types/universe';

export const BRAND_INFO = {
  name: 'NITHINVERSE',
  tagline: 'A UNIVERSE BUILT FROM IDEAS.',
  ownerName: 'Surarapu Nithin',
  headline: 'B.Tech ECE Student | Python & AI/ML Enthusiast',
  degree: 'B.Tech — Electronics and Communication Engineering',
  college: 'TKR College of Engineering & Technology, Hyderabad',
};

export const CONTACT_INFO = {
  email: 'surarapunithin@gmail.com',
  linkedin: 'https://www.linkedin.com/in/nithin-surarapu-a0300a372',
  github: 'https://github.com/surarapunithin-19',
  instagram: 'https://www.instagram.com/nithiinn.19',
};

export const UNIVERSE_MODES: ModeMeta[] = [
  {
    id: 'cortex',
    label: 'Cortex',
    shapeName: 'Neural Brain',
    subtitle: 'Personality, thoughts, interests & identity',
    description:
      'Dual-hemisphere neural topology mapping curiosity, systems thinking, and creative technology.',
    accentHex: '#38bdf8',
  },
  {
    id: 'andromeda',
    label: 'Andromeda',
    shapeName: 'Spiral Galaxy',
    subtitle: 'Projects, ideas & experimental builds',
    description:
      'Four-arm spiral constellation where each product concept orbits as its own distinct world.',
    accentHex: '#60a5fa',
  },
  {
    id: 'genome',
    label: 'Genome',
    shapeName: 'DNA Double Helix',
    subtitle: 'Education, skills & technical journey',
    description:
      'Intertwined engineering foundations in ECE, modern web interfaces, and AI experimentation.',
    accentHex: '#818cf8',
  },
  {
    id: 'oracle',
    label: 'Oracle',
    shapeName: 'Orbital Constellation',
    subtitle: 'Goals, ambitions & future trajectory',
    description:
      'Calibrated celestial sphere charting long-term software engineering and product horizons.',
    accentHex: '#38bdf8',
  },
  {
    id: 'singularity',
    label: 'Singularity',
    shapeName: 'Event Horizon',
    subtitle: 'Complete connected digital universe',
    description:
      'Gravitational synthesis binding identity, creations, tools, and ambitions into one system.',
    accentHex: '#a78bfa',
  },
];

export const COLOR_PALETTES: {
  id: ColorPaletteId;
  label: string;
  primary: [number, number, number];
  secondary: [number, number, number];
  core: [number, number, number];
}[] = [
  {
    id: 'ice-cyan',
    label: 'Ice Cyan',
    primary: [0.22, 0.74, 0.98],
    secondary: [0.38, 0.52, 0.98],
    core: [0.85, 0.96, 1.0],
  },
  {
    id: 'violet-nebula',
    label: 'Violet Nebula',
    primary: [0.55, 0.45, 0.98],
    secondary: [0.22, 0.78, 0.96],
    core: [0.92, 0.86, 1.0],
  },
  {
    id: 'solar-cobalt',
    label: 'Deep Cobalt',
    primary: [0.18, 0.56, 0.98],
    secondary: [0.14, 0.82, 0.88],
    core: [0.78, 0.92, 1.0],
  },
];

export const AI_TOOLS_EXPLORED: AiToolExploration[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    role: 'Ideation & rapid prototyping',
    colorHex: '#38bdf8',
    statusNote: 'Explored',
  },
  {
    id: 'claude',
    name: 'Claude',
    role: 'Architecture & reasoning',
    colorHex: '#60a5fa',
    statusNote: 'Explored',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    role: 'Multimodal & AI Studio workflows',
    colorHex: '#818cf8',
    statusNote: 'Explored',
  },
  {
    id: 'codex',
    name: 'Codex',
    role: 'Code synthesis & refactoring',
    colorHex: '#38bdf8',
    statusNote: 'Explored',
  },
  {
    id: 'antigravity',
    name: 'Google Antigravity',
    role: 'Agentic development exploration',
    colorHex: '#a78bfa',
    statusNote: 'Explored',
  },
];

export const VERIFIED_BASE_STATS = {
  projectsDisplay: 'Multiple',
  hackathonsCount: 5,
  hackathonsLabel: '5 reported participations',
};

export const ABOUT_INTERESTS: string[] = [
  'Artificial intelligence',
  'Software development',
  'Web development',
  'UI/UX design',
  'Building useful products',
  'Automation',
  'Creative technology',
  'Music and futuristic interfaces',
];

export const ABOUT_TRAITS: { title: string; detail: string }[] = [
  {
    title: 'Curious & Ambitious',
    detail:
      'Driven by first-principles curiosity—always asking how emerging tools and interfaces can work better.',
  },
  {
    title: 'AI Tool Explorer',
    detail:
      'Actively experiments across ChatGPT, Claude, Gemini, Codex, and Google Antigravity to accelerate real builds.',
  },
  {
    title: 'Idea-to-Product Mindset',
    detail:
      'Focused on converting raw concepts into working prototypes and interactive web experiences.',
  },
  {
    title: 'Learning by Building',
    detail:
      'Bridging B.Tech ECE foundations with modern frontend engineering, APIs, and problem-solving products.',
  },
];

export const PROJECTS_UNIVERSE: ProjectItem[] = [
  {
    id: 'aurix-music',
    name: 'AURIX MUSIC',
    tagline: 'AI-powered futuristic music & social listening platform',
    description:
      'An AI-powered music platform focused on a premium listening experience, curated playlists, synchronized lyrics, intelligent recommendations, and shared social listening rooms.',
    stack: [
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Web Audio',
      'Supabase',
      'Gemini',
      'YouTube Data API',
    ],
    status: 'In Development',
    planetColor: '#38bdf8',
    accentColor: '#818cf8',
    orbitRadius: 3.1,
    orbitSpeed: 0.42,
    hasRing: true,
  },
  {
    id: 'jarvis-vnext',
    name: 'J.A.R.V.I.S. vNext',
    tagline: 'Personal holographic AI assistant concept',
    description:
      'A futuristic personal AI assistant concept combining voice interaction, persistent contextual memory, vision capabilities, task automation, and a spatial holographic interface.',
    stack: ['Python', 'Gemini'],
    status: 'Concept',
    planetColor: '#60a5fa',
    accentColor: '#38bdf8',
    orbitRadius: 3.9,
    orbitSpeed: 0.34,
    hasRing: true,
  },
  {
    id: 'hopon',
    name: 'HOPON',
    tagline: 'College-exclusive verified student ride-sharing',
    description:
      'A campus-exclusive student ride-sharing platform built around verified college student accounts, trusted peer matching, and safety-first commute coordination.',
    stack: ['React', 'Supabase', 'Auth Verification', 'Tailwind CSS'],
    status: 'Prototype',
    planetColor: '#2dd4bf',
    accentColor: '#38bdf8',
    orbitRadius: 4.6,
    orbitSpeed: 0.28,
  },
  {
    id: 'uni-ride',
    name: 'UNI RIDE',
    tagline: 'College bus tracking & campus transit system',
    description:
      'A college bus tracking and student transportation project designed to give students clearer route visibility, arrival timing awareness, and smoother daily commutes.',
    stack: ['JavaScript', 'React', 'Maps Integration', 'Real-time Feeds'],
    status: 'Prototype',
    planetColor: '#3b82f6',
    accentColor: '#93c5fd',
    orbitRadius: 5.3,
    orbitSpeed: 0.24,
  },
  {
    id: 'open-chat-ai',
    name: 'OPEN CHAT AI',
    tagline: 'Clean multi-model conversational workspace concept',
    description:
      'An AI chat application concept exploring clean message threading, structured prompt workflows, and responsive conversational UI ergonomics.',
    stack: ['React', 'Vite', 'TypeScript', 'LLM APIs'],
    status: 'Concept',
    planetColor: '#818cf8',
    accentColor: '#c084fc',
    orbitRadius: 6.0,
    orbitSpeed: 0.2,
  },
  {
    id: 'nfc-payments',
    name: 'NFC PAYMENTS',
    tagline: 'Tap-to-pay proximity transaction concept',
    description:
      'An NFC-based payment project concept exploring frictionless proximity checkout flows, token handshakes, and streamlined mobile confirmation UX.',
    stack: ['Web NFC', 'ECE Hardware Concepts', 'React', 'UI/UX'],
    status: 'Concept',
    planetColor: '#a78bfa',
    accentColor: '#60a5fa',
    orbitRadius: 6.7,
    orbitSpeed: 0.17,
    hasRing: true,
  },
  {
    id: 'agentx-maze-master',
    name: 'AGENTX MAZE MASTER',
    tagline: 'Self-learning navigation game built for a hackathon',
    description:
      'A self-learning navigation game developed for a hackathon where autonomous agents learn pathfinding strategies through dynamic maze environments.',
    stack: ['JavaScript', 'Pathfinding Logic', 'Interactive Canvas', 'AI Agents'],
    status: 'Hackathon Build',
    planetColor: '#38bdf8',
    accentColor: '#22d3ee',
    orbitRadius: 7.4,
    orbitSpeed: 0.15,
  },
  {
    id: 'pose-guidance-app',
    name: 'POSE GUIDANCE APP',
    tagline: 'Interactive photography pose exploration & framing guide',
    description:
      'An application concept helping users explore, preview, and follow curated photography poses with intuitive framing guidance during shoots.',
    stack: ['React', 'UI/UX Design', 'Vision Concepts', 'Mobile-First UI'],
    status: 'Concept',
    planetColor: '#67e8f9',
    accentColor: '#60a5fa',
    orbitRadius: 8.1,
    orbitSpeed: 0.13,
  },
];

export const JOURNEY_TIMELINE: JourneyMilestone[] = [
  {
    id: 'tkr-ece',
    phase: 'Foundation',
    title: 'B.Tech ECE at TKR College of Engineering & Technology, Hyderabad',
    summary:
      'Building core engineering problem-solving skills in Electronics and Communication Engineering while connecting hardware intuition with software systems.',
    focusTag: 'Academic Base',
  },
  {
    id: 'software-ai-spark',
    phase: 'Exploration',
    title: 'Started Exploring Software & AI Development',
    summary:
      'Ventured beyond coursework into modern web development, UI/UX craft, and generative AI tools to turn ideas into tangible interfaces.',
    focusTag: 'Web + AI',
  },
  {
    id: 'hackathons-5',
    phase: 'Arena',
    title: 'Participated in Five Hackathon Events',
    summary:
      'Tested rapid ideation, teamwork, and live prototyping under pressure across 5 hackathon participations, including builds like AgentX Maze Master.',
    focusTag: '5 Hackathons',
  },
  {
    id: 'experimental-projects',
    phase: 'Creation',
    title: 'Built Multiple Experimental Projects',
    summary:
      'Designed and prototyped concepts spanning campus mobility (HOPON, UNI RIDE), AI interfaces (J.A.R.V.I.S. vNext, OPEN CHAT AI), music (AURIX MUSIC), and NFC.',
    focusTag: 'Product Building',
  },
  {
    id: 'stack-expansion',
    phase: 'Toolkit',
    title: 'Explored React, APIs, Supabase & AI Development Tools',
    summary:
      'Hands-on exploration with React, Vite, Three.js, Supabase, Figma, and AI coding ecosystems including Google AI Studio, Gemini, Claude, and ChatGPT.',
    focusTag: 'Modern Stack',
  },
  {
    id: 'skill-refinement',
    phase: 'Growth',
    title: 'Continued Developing Technical & Design Craft',
    summary:
      'Sharpening code structure, TypeScript discipline, interactive 3D graphics, and user-centered product thinking.',
    focusTag: 'Engineering Depth',
  },
  {
    id: 'current-focus',
    phase: 'Present Orbit',
    title: 'Current Focus: Internships, Projects & Career Growth',
    summary:
      'Actively preparing for software engineering internships, shipping production-ready projects, and expanding real-world engineering impact.',
    focusTag: 'Active Goal',
  },
];

export const TECHNOLOGY_UNIVERSE: TechTool[] = [
  { id: 'html', name: 'HTML', category: 'Core Web', orbitRing: 1, angleDeg: 0, color: '#38bdf8' },
  { id: 'css', name: 'CSS', category: 'Core Web', orbitRing: 1, angleDeg: 72, color: '#60a5fa' },
  { id: 'js', name: 'JavaScript', category: 'Core Web', orbitRing: 1, angleDeg: 144, color: '#93c5fd' },
  { id: 'react', name: 'React', category: 'Core Web', orbitRing: 1, angleDeg: 216, color: '#38bdf8' },
  { id: 'vite', name: 'Vite', category: 'Core Web', orbitRing: 1, angleDeg: 288, color: '#818cf8' },

  { id: 'threejs', name: 'Three.js', category: '3D & UI', orbitRing: 2, angleDeg: 25, color: '#67e8f9' },
  { id: 'figma', name: 'Figma', category: '3D & UI', orbitRing: 2, angleDeg: 97, color: '#a78bfa' },
  { id: 'supabase', name: 'Supabase', category: 'Backend & Tools', orbitRing: 2, angleDeg: 169, color: '#38bdf8' },
  { id: 'github', name: 'GitHub', category: 'Backend & Tools', orbitRing: 2, angleDeg: 241, color: '#cbd5e1' },
  { id: 'vscode', name: 'VS Code', category: 'Backend & Tools', orbitRing: 2, angleDeg: 313, color: '#60a5fa' },

  { id: 'lovable', name: 'Lovable', category: 'AI Ecosystem', orbitRing: 3, angleDeg: 15, color: '#818cf8' },
  { id: 'ai-studio', name: 'Google AI Studio', category: 'AI Ecosystem', orbitRing: 3, angleDeg: 87, color: '#38bdf8' },
  { id: 'gemini', name: 'Gemini', category: 'AI Ecosystem', orbitRing: 3, angleDeg: 159, color: '#60a5fa' },
  { id: 'claude', name: 'Claude', category: 'AI Ecosystem', orbitRing: 3, angleDeg: 231, color: '#a78bfa' },
  { id: 'chatgpt', name: 'ChatGPT', category: 'AI Ecosystem', orbitRing: 3, angleDeg: 303, color: '#67e8f9' },
];

export const ORACLE_AMBITIONS: AmbitionNode[] = [
  {
    id: 'strong-swe',
    title: 'Become a Strong Software Engineer',
    horizon: 'Core Trajectory',
    description:
      'Master clean architecture, data structures, systems thinking, and dependable engineering execution.',
    coordinates: 'RA 04h 12m · Dec +28°',
  },
  {
    id: 'meaningful-ai',
    title: 'Build Meaningful AI-Powered Products',
    horizon: 'Product Horizon',
    description:
      'Create intelligent applications that genuinely solve human problems rather than thin wrappers.',
    coordinates: 'RA 07h 45m · Dec +41°',
  },
  {
    id: 'production-apps',
    title: 'Develop Production-Ready Applications',
    horizon: 'Engineering Standard',
    description:
      'Ship resilient, accessible, well-tested software built for real users at scale.',
    coordinates: 'RA 11h 08m · Dec +14°',
  },
  {
    id: 'internships',
    title: 'Gain Internship & Professional Experience',
    horizon: 'Near Orbit',
    description:
      'Collaborate with experienced engineering teams to learn production workflows and ship impactful features.',
    coordinates: 'RA 14h 30m · Dec -09°',
  },
  {
    id: 'more-hackathons',
    title: 'Participate in More Hackathons',
    horizon: 'Continuous Arena',
    description:
      'Keep pushing rapid creativity, cross-functional collaboration, and high-pressure prototyping.',
    coordinates: 'RA 17h 52m · Dec +33°',
  },
  {
    id: 'strong-portfolio',
    title: 'Build a Strong Technical Portfolio',
    horizon: 'Proof of Work',
    description:
      'Document every shipped build, case study, and open-source contribution inside NITHINVERSE.',
    coordinates: 'RA 20h 19m · Dec -22°',
  },
  {
    id: 'ambitious-career',
    title: 'Work Towards Ambitious Career Opportunities',
    horizon: 'Deep Future',
    description:
      'Position at the intersection of software engineering, AI systems, and human-centric interfaces.',
    coordinates: 'RA 23h 04m · Dec +54°',
  },
];
