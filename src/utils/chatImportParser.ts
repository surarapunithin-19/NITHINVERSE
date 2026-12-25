import type { ImportedAiStats } from '../types/universe';

const STORAGE_KEY = 'nithinverse_imported_ai_stats_v1';

export const EMPTY_IMPORTED_STATS: ImportedAiStats = {
  totalConversations: null,
  importantConversations: null,
  sharedProjects: null,
  toolCounts: {},
  sourceLabel: null,
  importedAt: null,
};

export interface ParseImportResult {
  ok: true;
  stats: ImportedAiStats;
}

export interface ParseImportError {
  ok: false;
  error: string;
}

function normalizeToolName(raw?: string): string {
  if (!raw) return 'Other AI';
  const lower = raw.toLowerCase();
  if (lower.includes('claude')) return 'Claude';
  if (lower.includes('gemini')) return 'Google Gemini';
  if (lower.includes('codex')) return 'Codex';
  if (lower.includes('antigravity')) return 'Google Antigravity';
  if (lower.includes('chatgpt') || lower.includes('openai') || lower.includes('gpt')) {
    return 'ChatGPT';
  }
  return raw.trim();
}

/**
 * Parses real AI chat history exports (ChatGPT conversations.json, Claude conversations.json,
 * or structured Nithinverse JSON exports) without inventing any fake statistics.
 */
export function parseChatHistoryJson(
  rawText: string,
  preferredSource?: string,
): ParseImportResult | ParseImportError {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please paste or upload a JSON chat export first.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON syntax. Please provide a valid JSON export file.',
    };
  }

  let conversations: Record<string, unknown>[] = [];
  let explicitSource = preferredSource;

  if (Array.isArray(parsed)) {
    conversations = parsed.filter(
      (item): item is Record<string, unknown> => typeof item === 'object' && item !== null,
    );
  } else if (typeof parsed === 'object' && parsed !== null) {
    const obj = parsed as Record<string, unknown>;
    if (typeof obj.tool === 'string') {
      explicitSource = obj.tool;
    } else if (typeof obj.source === 'string') {
      explicitSource = obj.source;
    }

    if (Array.isArray(obj.conversations)) {
      conversations = obj.conversations.filter(
        (item): item is Record<string, unknown> => typeof item === 'object' && item !== null,
      );
    } else if (Array.isArray(obj.chats)) {
      conversations = obj.chats.filter(
        (item): item is Record<string, unknown> => typeof item === 'object' && item !== null,
      );
    } else {
      return {
        ok: false,
        error:
          'JSON object must include a "conversations" or "chats" array (or be a top-level array).',
      };
    }
  } else {
    return {
      ok: false,
      error: 'Unsupported JSON structure. Expected an array or object of conversations.',
    };
  }

  if (conversations.length === 0) {
    return {
      ok: false,
      error: 'No conversation entries were found in this export.',
    };
  }

  const toolCounts: Record<string, number> = {};
  let importantCount = 0;
  let sharedProjectCount = 0;

  for (const conv of conversations) {
    let detectedTool: string | undefined;

    if (typeof conv.tool === 'string') {
      detectedTool = conv.tool;
    } else if (typeof conv.model === 'string') {
      detectedTool = conv.model;
    } else if (explicitSource) {
      detectedTool = explicitSource;
    } else if ('mapping' in conv && 'current_node' in conv) {
      detectedTool = 'ChatGPT';
    } else if ('chat_messages' in conv || ('uuid' in conv && 'name' in conv)) {
      detectedTool = 'Claude';
    } else {
      detectedTool = 'Google Gemini';
    }

    const toolKey = normalizeToolName(detectedTool);
    toolCounts[toolKey] = (toolCounts[toolKey] ?? 0) + 1;

    if (conv.is_starred === true || conv.important === true || conv.starred === true) {
      importantCount++;
    }
    if (conv.is_shared === true || conv.shared === true || typeof conv.project_id === 'string') {
      sharedProjectCount++;
    }
  }

  const detectedSources = Object.keys(toolCounts);
  const sourceLabel =
    detectedSources.length === 1
      ? `${detectedSources[0]} Export`
      : `${detectedSources.length} AI Sources`;

  return {
    ok: true,
    stats: {
      totalConversations: conversations.length,
      importantConversations: importantCount,
      sharedProjects: sharedProjectCount,
      toolCounts,
      sourceLabel,
      importedAt: new Date().toISOString(),
    },
  };
}

export function loadImportedAiStats(): ImportedAiStats {
  if (typeof window === 'undefined' || !window.localStorage) {
    return EMPTY_IMPORTED_STATS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_IMPORTED_STATS;
    const parsed = JSON.parse(raw) as Partial<ImportedAiStats>;
    if (typeof parsed.totalConversations !== 'number') {
      return EMPTY_IMPORTED_STATS;
    }
    return {
      totalConversations: parsed.totalConversations,
      importantConversations:
        typeof parsed.importantConversations === 'number' ? parsed.importantConversations : 0,
      sharedProjects: typeof parsed.sharedProjects === 'number' ? parsed.sharedProjects : 0,
      toolCounts:
        parsed.toolCounts && typeof parsed.toolCounts === 'object' ? parsed.toolCounts : {},
      sourceLabel: typeof parsed.sourceLabel === 'string' ? parsed.sourceLabel : 'Imported JSON',
      importedAt: typeof parsed.importedAt === 'string' ? parsed.importedAt : null,
    };
  } catch {
    return EMPTY_IMPORTED_STATS;
  }
}

export function saveImportedAiStats(stats: ImportedAiStats): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function clearImportedAiStats(): ImportedAiStats {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return EMPTY_IMPORTED_STATS;
}

export const SAMPLE_EXPORT_TEMPLATE = JSON.stringify(
  {
    source: 'Nithinverse Multi-Tool Archive Template',
    conversations: [
      { title: 'AURIX Music Spatial UI Architecture', tool: 'Claude', important: true, shared: true },
      { title: 'Three.js Neural Particle Morph Shader', tool: 'Google Gemini', important: true },
      { title: 'HOPON Campus Verification Flow', tool: 'ChatGPT', shared: true },
      { title: 'AgentX Maze Pathfinding Tuning', tool: 'Codex' },
      { title: 'J.A.R.V.I.S. vNext Memory Graph', tool: 'Google Antigravity', important: true },
    ],
  },
  null,
  2,
);
