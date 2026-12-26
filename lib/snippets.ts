import type { CompilerMode } from './templates';

export interface SavedSnippet {
  id: string;
  title: string;
  mode: CompilerMode;
  tailwindEnabled: boolean;
  enabledPackages: string[];
  files: Record<string, string>;
  activeFile: string;
  updatedAt: number;
}

export interface SharePayload {
  title?: string;
  mode: CompilerMode;
  tailwindEnabled: boolean;
  enabledPackages: string[];
  files: Record<string, string>;
  activeFile?: string;
}

const SNIPPETS_STORAGE_KEY = 'react-compiler-saved-snippets-v1';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `snip_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function listSavedSnippets(): SavedSnippet[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SNIPPETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedSnippet =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          item.files &&
          typeof item.files === 'object'
      )
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  } catch {
    return [];
  }
}

function writeSnippets(items: SavedSnippet[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function saveSnippet(input: {
  id?: string | null;
  title: string;
  mode: CompilerMode;
  tailwindEnabled: boolean;
  enabledPackages: string[];
  files: Record<string, string>;
  activeFile: string;
}): { snippet: SavedSnippet; all: SavedSnippet[]; updated: boolean } {
  const existing = listSavedSnippets();
  const cleanTitle = input.title.trim() || 'Untitled Snippet';
  const now = Date.now();

  if (input.id) {
    const idx = existing.findIndex((item) => item.id === input.id);
    if (idx !== -1) {
      const updatedSnippet: SavedSnippet = {
        ...existing[idx],
        title: cleanTitle,
        mode: input.mode,
        tailwindEnabled: input.tailwindEnabled,
        enabledPackages: [...input.enabledPackages],
        files: { ...input.files },
        activeFile: input.files[input.activeFile]
          ? input.activeFile
          : Object.keys(input.files)[0],
        updatedAt: now,
      };
      const next = [updatedSnippet, ...existing.filter((item) => item.id !== input.id)];
      writeSnippets(next);
      return { snippet: updatedSnippet, all: next, updated: true };
    }
  }

  const created: SavedSnippet = {
    id: generateId(),
    title: cleanTitle,
    mode: input.mode,
    tailwindEnabled: input.tailwindEnabled,
    enabledPackages: [...input.enabledPackages],
    files: { ...input.files },
    activeFile: input.files[input.activeFile]
      ? input.activeFile
      : Object.keys(input.files)[0],
    updatedAt: now,
  };
  const next = [created, ...existing];
  writeSnippets(next);
  return { snippet: created, all: next, updated: false };
}

export function renameSnippet(id: string, title: string): SavedSnippet[] {
  const cleanTitle = title.trim();
  if (!cleanTitle) return listSavedSnippets();
  const next = listSavedSnippets().map((item) =>
    item.id === id ? { ...item, title: cleanTitle, updatedAt: Date.now() } : item
  );
  writeSnippets(next);
  return next;
}

export function deleteSnippet(id: string): SavedSnippet[] {
  const next = listSavedSnippets().filter((item) => item.id !== id);
  writeSnippets(next);
  return next;
}

/**
 * UTF-8 safe Base64URL encoder for storing workspace state inside URL hashes.
 */
export function encodeSharePayload(payload: SharePayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Decodes either UTF-8 Base64URL `#code=` payloads or legacy `btoa(encodeURIComponent(...))` hashes.
 */
export function decodeSharePayload(hash: string): SharePayload | null {
  if (!hash || !hash.includes('code=')) return null;
  const raw = hash.replace(/^#/, '').split('&').find((part) => part.startsWith('code='));
  if (!raw) return null;
  const token = raw.slice(5);
  if (!token) return null;

  // Attempt UTF-8 Base64URL decode first
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<SharePayload>;
    if (parsed && parsed.files && typeof parsed.files === 'object' && Object.keys(parsed.files).length > 0) {
      return {
        title: typeof parsed.title === 'string' ? parsed.title : undefined,
        mode: parsed.mode === 'jsx' ? 'jsx' : 'tsx',
        tailwindEnabled: typeof parsed.tailwindEnabled === 'boolean' ? parsed.tailwindEnabled : true,
        enabledPackages: Array.isArray(parsed.enabledPackages) ? parsed.enabledPackages : [],
        files: parsed.files,
        activeFile: typeof parsed.activeFile === 'string' ? parsed.activeFile : undefined,
      };
    }
  } catch {
    // Fall through to legacy decode format
  }

  // Backwards-compatible legacy decode: btoa(encodeURIComponent(JSON.stringify(...)))
  try {
    const parsed = JSON.parse(decodeURIComponent(atob(token))) as Partial<SharePayload>;
    if (parsed && parsed.files && typeof parsed.files === 'object' && Object.keys(parsed.files).length > 0) {
      return {
        title: typeof parsed.title === 'string' ? parsed.title : undefined,
        mode: parsed.mode === 'jsx' ? 'jsx' : 'tsx',
        tailwindEnabled: typeof parsed.tailwindEnabled === 'boolean' ? parsed.tailwindEnabled : true,
        enabledPackages: Array.isArray(parsed.enabledPackages) ? parsed.enabledPackages : [],
        files: parsed.files,
        activeFile: typeof parsed.activeFile === 'string' ? parsed.activeFile : undefined,
      };
    }
  } catch {
    return null;
  }

  return null;
}

export function buildShareUrl(payload: SharePayload): { url: string; encoded: string } {
  const encoded = encodeSharePayload(payload);
  if (typeof window === 'undefined') {
    return { url: `#code=${encoded}`, encoded };
  }
  return {
    url: `${window.location.origin}${window.location.pathname}#code=${encoded}`,
    encoded,
  };
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
