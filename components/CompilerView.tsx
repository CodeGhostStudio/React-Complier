'use client';

import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileDown,
  Maximize2,
  Minimize2,
  Monitor,
  Package,
  Play,
  Plus,
  RotateCcw,
  Share2,
  Smartphone,
  Tablet,
  Terminal,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  CDN_PACKAGES,
  TEMPLATES,
  type CompilerMode,
  type PlaygroundTemplate,
} from '@/lib/templates';
import { buildPreviewSrcDoc } from '@/lib/compiler';
import { playFeedback } from '@/lib/feedback';
import {
  decodeSharePayload,
  deleteSnippet,
  listSavedSnippets,
  renameSnippet,
  saveSnippet,
  type SavedSnippet,
} from '@/lib/snippets';
import CodeEditor from './CodeEditor';
import ConsolePanel, { type ConsoleEntry, type LogLevel } from './ConsolePanel';
import SnippetsSheet, { type SheetTab } from './SnippetsSheet';

export interface IncomingWorkspace {
  templateId?: string;
  mode?: CompilerMode;
  files: Record<string, string>;
  activeFile?: string;
  mergeWithExisting?: boolean;
  label?: string;
}

interface CompilerViewProps {
  isDarkMode: boolean;
  incomingWorkspace?: IncomingWorkspace | null;
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile';
type MobilePane = 'editor' | 'preview' | 'console';

const STORAGE_KEY = 'react-compiler-workspace-v1';

interface StoredWorkspace {
  templateId: string;
  mode: CompilerMode;
  files: Record<string, string>;
  activeFile: string;
  tailwindEnabled: boolean;
  autoRun: boolean;
  enabledPackages: string[];
  fontSize: number;
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function loadInitialWorkspace(incoming?: IncomingWorkspace | null): {
  templateId: string;
  mode: CompilerMode;
  files: Record<string, string>;
  activeFile: string;
  tailwindEnabled: boolean;
  autoRun: boolean;
  enabledPackages: string[];
  fontSize: number;
  initialToast: string | null;
} {
  const defaultTemplate = TEMPLATES[0];
  let saved: Partial<StoredWorkspace> | null = null;

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        saved = JSON.parse(raw) as Partial<StoredWorkspace>;
      }
    } catch {
      saved = null;
    }
  }

  if (incoming) {
    const mergedFiles = incoming.mergeWithExisting && saved?.files
      ? { ...saved.files, ...incoming.files }
      : { ...incoming.files };
    const nextActive =
      incoming.activeFile && mergedFiles[incoming.activeFile]
        ? incoming.activeFile
        : Object.keys(mergedFiles)[0];
    return {
      templateId: incoming.templateId ?? saved?.templateId ?? defaultTemplate.id,
      mode: incoming.mode ?? saved?.mode ?? defaultTemplate.mode,
      files: mergedFiles,
      activeFile: nextActive,
      tailwindEnabled: typeof saved?.tailwindEnabled === 'boolean' ? saved.tailwindEnabled : true,
      autoRun: typeof saved?.autoRun === 'boolean' ? saved.autoRun : true,
      enabledPackages: Array.isArray(saved?.enabledPackages) ? saved.enabledPackages : [],
      fontSize: typeof saved?.fontSize === 'number' ? saved.fontSize : 13,
      initialToast: incoming.label ?? null,
    };
  }

  if (typeof window !== 'undefined' && window.location.hash.includes('code=')) {
    const decoded = decodeSharePayload(window.location.hash);
    if (decoded) {
      const nextActive =
        decoded.activeFile && decoded.files[decoded.activeFile]
          ? decoded.activeFile
          : Object.keys(decoded.files)[0];
      return {
        templateId: defaultTemplate.id,
        mode: decoded.mode,
        files: decoded.files,
        activeFile: nextActive,
        tailwindEnabled: decoded.tailwindEnabled,
        autoRun: true,
        enabledPackages: decoded.enabledPackages,
        fontSize: 13,
        initialToast: decoded.title
          ? `Loaded shared snippet "${decoded.title}"`
          : 'Loaded shared workspace from URL',
      };
    }
  }

  if (saved?.files && Object.keys(saved.files).length > 0) {
    return {
      templateId: saved.templateId ?? defaultTemplate.id,
      mode: saved.mode === 'jsx' ? 'jsx' : 'tsx',
      files: saved.files,
      activeFile:
        saved.activeFile && saved.files[saved.activeFile]
          ? saved.activeFile
          : Object.keys(saved.files)[0],
      tailwindEnabled: typeof saved.tailwindEnabled === 'boolean' ? saved.tailwindEnabled : true,
      autoRun: typeof saved.autoRun === 'boolean' ? saved.autoRun : true,
      enabledPackages: Array.isArray(saved.enabledPackages) ? saved.enabledPackages : [],
      fontSize: typeof saved.fontSize === 'number' ? saved.fontSize : 13,
      initialToast: null,
    };
  }

  return {
    templateId: defaultTemplate.id,
    mode: defaultTemplate.mode,
    files: { ...defaultTemplate.files },
    activeFile: 'App.tsx',
    tailwindEnabled: true,
    autoRun: true,
    enabledPackages: [],
    fontSize: 13,
    initialToast: null,
  };
}

export default function CompilerView({ isDarkMode, incomingWorkspace }: CompilerViewProps) {
  const [initial] = useState(() => loadInitialWorkspace(incomingWorkspace));

  const [templateId, setTemplateId] = useState<string>(initial.templateId);
  const [mode, setMode] = useState<CompilerMode>(initial.mode);
  const [files, setFiles] = useState<Record<string, string>>(initial.files);
  const [activeFile, setActiveFile] = useState<string>(initial.activeFile);
  const [tailwindEnabled, setTailwindEnabled] = useState(initial.tailwindEnabled);
  const [autoRun, setAutoRun] = useState(initial.autoRun);
  const [xRayEnabled, setXRayEnabled] = useState(false);
  const [enabledPackages, setEnabledPackages] = useState<string[]>(initial.enabledPackages);
  const [fontSize, setFontSize] = useState<number>(initial.fontSize);

  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [mobilePane, setMobilePane] = useState<MobilePane>('editor');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showConsoleDesktop, setShowConsoleDesktop] = useState(true);
  const [splitPercent, setSplitPercent] = useState(50);

  const [srcDoc, setSrcDoc] = useState('');
  const [previewKey, setPreviewKey] = useState(0);
  const [compileTimeMs, setCompileTimeMs] = useState<number | null>(null);
  const [lastError, setLastError] = useState('');
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([]);

  const [showPackageMenu, setShowPackageMenu] = useState(false);
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('Card.tsx');
  const [toast, setToast] = useState<string | null>(initial.initialToast);
  const [copiedCode, setCopiedCode] = useState(false);

  const [savedSnippets, setSavedSnippets] = useState<SavedSnippet[]>(() => listSavedSnippets());
  const [activeSnippetId, setActiveSnippetId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTab, setSheetTab] = useState<SheetTab>('saved');
  const [sheetSessionKey, setSheetSessionKey] = useState(0);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const logIdRef = useRef(1);
  const packageMenuRef = useRef<HTMLDivElement | null>(null);
  const hasCompiledRef = useRef(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2200);
  }, []);

  // Auto-dismiss initial toast if present
  useEffect(() => {
    if (!initial.initialToast) return;
    const msg = initial.initialToast;
    const timer = window.setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [initial.initialToast]);

  // Persist workspace changes to localStorage
  useEffect(() => {
    try {
      const payload: StoredWorkspace = {
        templateId,
        mode,
        files,
        activeFile,
        tailwindEnabled,
        autoRun,
        enabledPackages,
        fontSize,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [templateId, mode, files, activeFile, tailwindEnabled, autoRun, enabledPackages, fontSize]);

  // Close package dropdown when clicking outside
  useEffect(() => {
    if (!showPackageMenu) return;
    const handleOutside = (e: MouseEvent) => {
      if (packageMenuRef.current && !packageMenuRef.current.contains(e.target as Node)) {
        setShowPackageMenu(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [showPackageMenu]);

  // Listen to iframe console / compile messages
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;
      const data = event.data;
      if (!data || data.source !== 'react-compiler-preview') return;

      if (data.type === 'compiled') {
        setCompileTimeMs(typeof data.duration === 'number' ? data.duration : null);
        setLastError('');
        return;
      }

      const level: LogLevel =
        data.level === 'warn' || data.level === 'error' || data.level === 'info'
          ? data.level
          : 'log';

      if (data.type === 'compile-error') {
        setLastError(String(data.message || 'Compile error'));
        playFeedback('error');
      }

      setConsoleLogs((prev) => [
        ...prev.slice(-199),
        {
          id: logIdRef.current++,
          level,
          message: String(data.message ?? ''),
          time: nowTimeLabel(),
        },
      ]);
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Compile preview document
  const compileAndRun = useCallback(
    (forceReload = false) => {
      setLastError('');
      const html = buildPreviewSrcDoc({
        files,
        mode,
        tailwindEnabled,
        isDarkMode,
        enabledPackages,
        xRayEnabled,
      });
      setSrcDoc(html);
      if (forceReload) {
        setPreviewKey((k) => k + 1);
      }
    },
    [files, mode, tailwindEnabled, isDarkMode, enabledPackages, xRayEnabled]
  );

  // Debounced auto-run (uses ref to avoid re-triggering when srcDoc updates)
  useEffect(() => {
    if (!autoRun && hasCompiledRef.current) return;
    const delay = hasCompiledRef.current ? 320 : 0;
    const timer = window.setTimeout(() => {
      hasCompiledRef.current = true;
      compileAndRun(false);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [autoRun, compileAndRun]);

  // Split-pane drag handlers
  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(72, Math.max(28, pct)));
    };
    const handleUp = () => {
      isDraggingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, []);

  const startSplitDrag = () => {
    isDraggingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  const activeCode = files[activeFile] ?? '';

  const handleCodeChange = (next: string) => {
    setFiles((prev) => ({ ...prev, [activeFile]: next }));
  };

  const handleSelectTemplate = (tpl: PlaygroundTemplate) => {
    playFeedback('select');
    setTemplateId(tpl.id);
    setMode(tpl.mode);
    setFiles({ ...tpl.files });
    setActiveFile(Object.keys(tpl.files)[0]);
    setActiveSnippetId(null);
    setConsoleLogs([]);
    setLastError('');
    showToast(`Loaded "${tpl.name}"`);
  };

  const handleReset = () => {
    playFeedback('tap');
    const tpl = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0];
    setMode(tpl.mode);
    setFiles({ ...tpl.files });
    setActiveFile(Object.keys(tpl.files)[0]);
    setActiveSnippetId(null);
    setConsoleLogs([]);
    setLastError('');
    showToast('Reset to starter template');
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      playFeedback('success');
      setCopiedCode(true);
      showToast(`Copied ${activeFile}`);
      setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      playFeedback('error');
      showToast('Unable to access clipboard');
    }
  };

  const handleDownloadFile = () => {
    playFeedback('success');
    const blob = new Blob([activeCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeFile;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${activeFile}`);
  };

  const handleExportBundle = () => {
    playFeedback('success');
    const html = buildPreviewSrcDoc({
      files,
      mode,
      tailwindEnabled,
      isDarkMode,
      enabledPackages,
      xRayEnabled: false,
    });
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `react-compiler-${templateId}.html`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported standalone HTML');
  };

  const openSnippetsSheet = (nextTab: SheetTab) => {
    playFeedback('tap');
    setSavedSnippets(listSavedSnippets());
    setSheetTab(nextTab);
    setSheetSessionKey((k) => k + 1);
    setSheetOpen(true);
  };

  const handleSaveNewSnippet = (title: string) => {
    const { snippet, all } = saveSnippet({
      title,
      mode,
      tailwindEnabled,
      enabledPackages,
      files,
      activeFile,
    });
    setSavedSnippets(all);
    setActiveSnippetId(snippet.id);
    playFeedback('success');
    showToast(`Saved "${snippet.title}"`);
  };

  const handleUpdateSnippet = (id: string, title: string) => {
    const { snippet, all } = saveSnippet({
      id,
      title,
      mode,
      tailwindEnabled,
      enabledPackages,
      files,
      activeFile,
    });
    setSavedSnippets(all);
    setActiveSnippetId(snippet.id);
    playFeedback('success');
    showToast(`Updated "${snippet.title}"`);
  };

  const handleLoadSnippet = (snippet: SavedSnippet) => {
    playFeedback('success');
    setMode(snippet.mode);
    setTailwindEnabled(snippet.tailwindEnabled);
    setEnabledPackages([...snippet.enabledPackages]);
    setFiles({ ...snippet.files });
    setActiveFile(
      snippet.files[snippet.activeFile] ? snippet.activeFile : Object.keys(snippet.files)[0]
    );
    setActiveSnippetId(snippet.id);
    setConsoleLogs([]);
    setLastError('');
    showToast(`Loaded "${snippet.title}"`);
  };

  const handleRenameSnippet = (id: string, title: string) => {
    setSavedSnippets(renameSnippet(id, title));
    showToast('Snippet renamed');
  };

  const handleDeleteSnippet = (id: string) => {
    playFeedback('tap');
    setSavedSnippets(deleteSnippet(id));
    if (activeSnippetId === id) {
      setActiveSnippetId(null);
    }
    showToast('Snippet deleted');
  };

  const handleShare = () => {
    openSnippetsSheet('share');
  };

  const handleEvalRepl = (expression: string) => {
    setConsoleLogs((prev) => [
      ...prev.slice(-199),
      {
        id: logIdRef.current++,
        level: 'log',
        message: `> ${expression}`,
        time: nowTimeLabel(),
      },
    ]);
    iframeRef.current?.contentWindow?.postMessage(
      { source: 'react-compiler-repl', code: expression },
      '*'
    );
  };

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newFileName.trim().replace(/[^a-zA-Z0-9._-]/g, '');
    if (!cleaned) return;
    if (files[cleaned]) {
      setActiveFile(cleaned);
      setShowNewFileModal(false);
      return;
    }
    const baseName = cleaned.replace(/\.[a-z]+$/i, '') || 'Component';
    const initialContent = cleaned.endsWith('.css')
      ? `/* ${cleaned} */\n`
      : `import React from 'react';\n\nfunction ${baseName}() {\n  return (\n    <div className="p-4 rounded-2xl border border-[#E8BA7D]/20">\n      New component\n    </div>\n  );\n}\n`;
    setFiles((prev) => ({ ...prev, [cleaned]: initialContent }));
    setActiveFile(cleaned);
    setShowNewFileModal(false);
    setNewFileName('Component.tsx');
    playFeedback('success');
    showToast(`Created ${cleaned}`);
  };

  const handleDeleteFile = (name: string) => {
    const keys = Object.keys(files);
    if (keys.length <= 1 || name === 'App.tsx' || name === 'App.jsx') return;
    playFeedback('tap');
    const next = { ...files };
    delete next[name];
    setFiles(next);
    if (activeFile === name) {
      setActiveFile(Object.keys(next)[0]);
    }
    showToast(`Removed ${name}`);
  };

  const togglePackage = (id: string) => {
    setEnabledPackages((prev) => {
      const enabling = !prev.includes(id);
      playFeedback(enabling ? 'toggleOn' : 'toggleOff');
      return enabling ? [...prev, id] : prev.filter((item) => item !== id);
    });
  };

  const errorCount = consoleLogs.filter((l) => l.level === 'error').length;
  const warningCount = consoleLogs.filter((l) => l.level === 'warn').length;

  const previewWidthStyle =
    deviceMode === 'mobile' ? '375px' : deviceMode === 'tablet' ? '768px' : '100%';

  const splitCssVars = {
    '--editor-w': `${splitPercent}%`,
    '--preview-w': `${isFullscreen ? 100 : 100 - splitPercent}%`,
  } as CSSProperties;

  return (
    <div className="flex flex-col h-[calc(100dvh-56px)] pb-[68px] md:pb-0 w-full">
      {/* Compact Playground Action Toolbar */}
      <div className="ios-hairline-b bg-[var(--bg-elevated)] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Left: Template + Mode + Tailwind */}
        <div className="flex items-center gap-2 overflow-x-auto min-w-0">
          <select
            value={templateId}
            aria-label="Choose starter template"
            onChange={(e) => {
              const found = TEMPLATES.find((t) => t.id === e.target.value);
              if (found) handleSelectTemplate(found);
            }}
            className="h-9 rounded-xl px-2.5 text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-hairline)] outline-none cursor-pointer shrink-0"
          >
            {TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Language preset"
            className="flex items-center p-0.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] shrink-0"
          >
            {(['tsx', 'jsx'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  if (mode !== preset) playFeedback('select');
                  setMode(preset);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold uppercase transition-colors cursor-pointer ${
                  mode === preset
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-fg)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setTailwindEnabled((v) => {
                playFeedback(!v ? 'toggleOn' : 'toggleOff');
                return !v;
              })
            }
            className={`h-9 px-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              tailwindEnabled
                ? 'bg-[var(--accent-soft)] border-[var(--border-strong)] text-[var(--accent-primary)]'
                : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--text-muted)]'
            }`}
          >
            Tailwind {tailwindEnabled ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={() =>
              setXRayEnabled((v) => {
                playFeedback(!v ? 'toggleOn' : 'toggleOff');
                return !v;
              })
            }
            title="Outline re-rendered elements in amber"
            className={`hidden sm:inline-flex items-center gap-1 h-9 px-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              xRayEnabled
                ? 'bg-[var(--accent-soft)] border-[var(--border-strong)] text-[var(--accent-primary)]'
                : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>X-Ray</span>
          </button>

          <div ref={packageMenuRef} className="relative shrink-0 hidden sm:block">
            <button
              type="button"
              onClick={() => {
                playFeedback('tap');
                setShowPackageMenu((v) => !v);
              }}
              className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Packages{enabledPackages.length > 0 ? ` (${enabledPackages.length})` : ''}</span>
            </button>
            <AnimatePresence>
              {showPackageMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute left-0 mt-2 w-64 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-2xl p-2 z-40"
                >
                  <p className="text-[11px] font-medium text-[var(--text-muted)] px-2.5 py-1.5">
                    Browser CDN libraries
                  </p>
                  {CDN_PACKAGES.map((pkg) => {
                    const enabled = enabledPackages.includes(pkg.id);
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => togglePackage(pkg.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                          enabled
                            ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                            : 'hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-[var(--text-primary)]">
                            {pkg.name}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            {pkg.globalHint}
                          </div>
                        </div>
                        {enabled ? (
                          <Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                        ) : (
                          <Plus className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Run + Auto + Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() =>
              setAutoRun((v) => {
                playFeedback(!v ? 'toggleOn' : 'toggleOff');
                return !v;
              })
            }
            className={`hidden sm:inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              autoRun
                ? 'bg-[var(--accent-soft)] border-[var(--border-strong)] text-[var(--accent-primary)]'
                : 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
            }`}
          >
            <span>Auto {autoRun ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playFeedback('tap');
              compileAndRun(true);
            }}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-fg)] active:scale-[0.96] transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Run</span>
          </button>

          <button
            type="button"
            onClick={() => openSnippetsSheet('saved')}
            title="Saved snippets"
            aria-label="Open saved snippets"
            className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:brightness-110 border border-[var(--border-hairline)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Bookmark className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
            <span className="hidden sm:inline">
              Saved{savedSnippets.length > 0 ? ` (${savedSnippets.length})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            title="Generate shareable URL"
            aria-label="Share workspace link"
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleCopyCode}
            title="Copy active file"
            aria-label="Copy active file"
            className="hidden sm:flex w-9 h-9 rounded-xl items-center justify-center bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] transition-colors cursor-pointer"
          >
            {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleDownloadFile}
            title={`Download ${activeFile}`}
            aria-label={`Download ${activeFile}`}
            className="hidden lg:flex w-9 h-9 rounded-xl items-center justify-center bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleExportBundle}
            title="Export standalone HTML bundle"
            aria-label="Export standalone HTML bundle"
            className="hidden lg:flex w-9 h-9 rounded-xl items-center justify-center bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] transition-colors cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset template"
            aria-label="Reset template"
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              setIsFullscreen((v) => {
                playFeedback(!v ? 'toggleOn' : 'toggleOff');
                return !v;
              })
            }
            title={isFullscreen ? 'Exit fullscreen preview' : 'Expand preview'}
            aria-label={isFullscreen ? 'Exit fullscreen preview' : 'Expand preview'}
            className="hidden md:flex w-9 h-9 rounded-xl items-center justify-center bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-hairline)] transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile iOS Segmented Control (Editor | Preview | Console) */}
      <div className="md:hidden px-3 py-2 ios-hairline-b bg-[var(--bg-canvas)] shrink-0">
        <div
          role="tablist"
          aria-label="Playground views"
          className="relative grid grid-cols-3 p-1 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
        >
          {(
            [
              { id: 'editor', label: 'Editor', icon: Code2 },
              { id: 'preview', label: 'Preview', icon: Eye },
              { id: 'console', label: 'Console', icon: Terminal },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mobilePane === tab.id;
            const badge = tab.id === 'console' ? errorCount + warningCount : 0;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  if (mobilePane !== tab.id) playFeedback('select');
                  setMobilePane(tab.id);
                }}
                className={`relative z-10 min-h-[40px] flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-playground-seg"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-sm -z-10"
                  />
                )}
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
                {badge > 0 && (
                  <span className="text-[10px] font-mono-ios text-red-400 tabular-nums">
                    ({badge})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Workspace (Desktop/Tablet) / Single Active Pane (Mobile) */}
      <div
        ref={splitContainerRef}
        style={splitCssVars}
        className="flex-1 min-h-0 flex flex-col md:flex-row relative overflow-hidden"
      >
        {/* Editor Pane */}
        <section
          aria-label="Code editor pane"
          className={`${
            mobilePane === 'editor' ? 'flex' : 'hidden'
          } ${isFullscreen ? 'md:hidden' : 'md:flex md:w-[var(--editor-w)]'} flex-col min-h-0 min-w-0 flex-1 md:flex-none`}
        >
          {/* File Tabs Bar */}
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 ios-hairline-b bg-[var(--bg-elevated)] shrink-0">
            <div className="flex items-center gap-1 overflow-x-auto min-w-0">
              {Object.keys(files).map((name) => {
                const active = activeFile === name;
                const canDelete =
                  name !== 'App.tsx' && name !== 'App.jsx' && Object.keys(files).length > 1;
                return (
                  <div
                    key={name}
                    className={`group flex items-center rounded-xl transition-colors shrink-0 ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (activeFile !== name) playFeedback('select');
                        setActiveFile(name);
                      }}
                      className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap"
                    >
                      <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{name}</span>
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteFile(name)}
                        aria-label={`Remove ${name}`}
                        className="pr-2 py-1.5 opacity-60 hover:opacity-100 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  playFeedback('tap');
                  setShowNewFileModal(true);
                }}
                aria-label="Create new file"
                title="New file"
                className="w-7 h-7 ml-1 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-2 shrink-0 pr-1">
              <select
                value={fontSize}
                aria-label="Editor font size"
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="bg-transparent text-[11px] font-mono-ios text-[var(--text-muted)] outline-none cursor-pointer"
              >
                {[12, 13, 14, 16].map((sz) => (
                  <option key={sz} value={sz} className="bg-[#1D140D] text-[#F7EFE3]">
                    {sz}px
                  </option>
                ))}
              </select>
            </div>
          </div>

          <CodeEditor
            value={activeCode}
            filename={activeFile}
            isDarkMode={isDarkMode}
            fontSize={fontSize}
            onChange={handleCodeChange}
            onRunShortcut={() => compileAndRun(true)}
          />
        </section>

        {/* Draggable Desktop Divider */}
        {!isFullscreen && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize editor and preview panes"
            onPointerDown={startSplitDrag}
            onDoubleClick={() => setSplitPercent(50)}
            title="Drag to resize · Double-click to reset"
            className="hidden md:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-[var(--border-hairline)] hover:bg-[var(--accent-primary)]/45 transition-colors"
          >
            <span className="w-0.5 h-8 rounded-full bg-[var(--text-muted)]/50" />
          </div>
        )}

        {/* Preview + Desktop Console Pane */}
        <section
          aria-label="Live preview pane"
          className={`${
            mobilePane === 'preview' ? 'flex' : 'hidden'
          } md:flex md:w-[var(--preview-w)] flex-col min-h-0 min-w-0 flex-1 md:flex-none`}
        >
          {/* Preview Header Toolbar */}
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 ios-hairline-b bg-[var(--bg-elevated)] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Eye className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
              <span className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
                Live Preview
              </span>
              {compileTimeMs !== null && !lastError && (
                <span className="text-[11px] font-mono-ios text-[var(--text-muted)] tabular-nums truncate">
                  · Compiled in {compileTimeMs}ms
                </span>
              )}
              {lastError && (
                <span className="text-[11px] font-medium text-red-400 truncate">
                  · Build error
                </span>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-xl bg-[var(--bg-subtle)]/70 shrink-0">
              {(
                [
                  { id: 'desktop', icon: Monitor, label: 'Desktop 100%' },
                  { id: 'tablet', icon: Tablet, label: 'Tablet 768px' },
                  { id: 'mobile', icon: Smartphone, label: 'Mobile 375px' },
                ] as const
              ).map((vp) => {
                const Icon = vp.icon;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => {
                      if (deviceMode !== vp.id) playFeedback('select');
                      setDeviceMode(vp.id);
                    }}
                    title={vp.label}
                    aria-label={vp.label}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                      deviceMode === vp.id
                        ? 'bg-[var(--bg-elevated)] text-[var(--accent-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inline Error Alert Strip */}
          {lastError && (
            <div className="flex items-start gap-2 px-3 py-2 bg-red-500/12 ios-hairline-b text-red-300 text-xs font-mono-ios shrink-0">
              <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
              <span className="flex-1 break-words line-clamp-2">{lastError}</span>
              <button
                type="button"
                onClick={() => {
                  setShowConsoleDesktop(true);
                  setMobilePane('console');
                }}
                className="text-[11px] font-sans font-semibold underline shrink-0 cursor-pointer"
              >
                Inspect
              </button>
            </div>
          )}

          {/* Sandboxed Preview Frame */}
          <div className="flex-1 min-h-0 flex justify-center overflow-auto bg-black/15">
            <iframe
              key={previewKey}
              ref={iframeRef}
              title="React Compiler Live Preview"
              srcDoc={srcDoc}
              sandbox="allow-scripts"
              style={{ width: previewWidthStyle }}
              className={`h-full min-h-[260px] border-0 transition-[width] duration-200 bg-[var(--bg-canvas)] ${
                deviceMode !== 'desktop' ? 'shadow-2xl border-x border-[var(--border-hairline)]' : ''
              }`}
            />
          </div>

          {/* Collapsible Console Drawer on Desktop/Tablet */}
          <div className="hidden md:flex flex-col ios-hairline-t bg-[var(--bg-elevated)] shrink-0">
            <button
              type="button"
              onClick={() =>
                setShowConsoleDesktop((v) => {
                  playFeedback('select');
                  return !v;
                })
              }
              className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]/50 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 tabular-nums">
                <Terminal className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                <span>Console</span>
                <span className="text-[var(--text-muted)] font-normal">
                  {consoleLogs.length} {consoleLogs.length === 1 ? 'entry' : 'entries'}
                </span>
                {errorCount > 0 && (
                  <span className="text-red-400 font-medium">
                    · {errorCount} error{errorCount === 1 ? '' : 's'}
                  </span>
                )}
                {warningCount > 0 && (
                  <span className="text-amber-400 font-medium">
                    · {warningCount} warning{warningCount === 1 ? '' : 's'}
                  </span>
                )}
              </span>
              {showConsoleDesktop ? (
                <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
              ) : (
                <ChevronUp className="w-4 h-4 text-[var(--text-muted)]" />
              )}
            </button>
            {showConsoleDesktop && (
              <div className="h-[200px] min-h-0">
                <ConsolePanel
                  logs={consoleLogs}
                  onClear={() => {
                    setConsoleLogs([]);
                    setLastError('');
                  }}
                  onEval={handleEvalRepl}
                />
              </div>
            )}
          </div>
        </section>

        {/* Mobile Full-Height Console Pane */}
        <section
          aria-label="Console pane"
          className={`${mobilePane === 'console' ? 'flex' : 'hidden'} md:hidden flex-col flex-1 min-h-0`}
        >
          <ConsolePanel
            logs={consoleLogs}
            onClear={() => {
              setConsoleLogs([]);
              setLastError('');
            }}
            onEval={handleEvalRepl}
          />
        </section>
      </div>

      {/* New File Sheet / Modal */}
      <AnimatePresence>
        {showNewFileModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowNewFileModal(false)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          >
            <motion.form
              onSubmit={handleCreateFile}
              initial={{ y: 30, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] p-6 pb-safe shadow-2xl"
            >
              <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mb-4 sm:hidden" />
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  New workspace file
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNewFileModal(false)}
                  aria-label="Close"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <label className="block text-xs text-[var(--text-secondary)] mb-2">
                Filename (.tsx, .jsx, or .css)
              </label>
              <input
                type="text"
                autoFocus
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="Card.tsx"
                className="w-full h-11 rounded-2xl px-4 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm font-mono-ios text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)] mb-5"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewFileModal(false)}
                  className="flex-1 min-h-[44px] rounded-2xl bg-[var(--bg-subtle)] text-sm font-medium text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-2xl bg-[var(--accent-primary)] text-[var(--accent-fg)] text-sm font-semibold cursor-pointer"
                >
                  Create File
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Saved Snippets & Encoded URL Share Sheet */}
      <SnippetsSheet
        key={sheetSessionKey}
        open={sheetOpen}
        initialTab={sheetTab}
        snippets={savedSnippets}
        activeSnippetId={activeSnippetId}
        activeSnippetTitle={
          savedSnippets.find((s) => s.id === activeSnippetId)?.title ??
          TEMPLATES.find((t) => t.id === templateId)?.name ??
          'My Snippet'
        }
        currentPayload={{
          title:
            savedSnippets.find((s) => s.id === activeSnippetId)?.title ??
            TEMPLATES.find((t) => t.id === templateId)?.name,
          mode,
          tailwindEnabled,
          enabledPackages,
          files,
          activeFile,
        }}
        onClose={() => setSheetOpen(false)}
        onSaveNew={handleSaveNewSnippet}
        onUpdateExisting={handleUpdateSnippet}
        onLoadSnippet={handleLoadSnippet}
        onRenameSnippet={handleRenameSnippet}
        onDeleteSnippet={handleDeleteSnippet}
        onNotify={showToast}
      />

      {/* Non-blocking Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            role="status"
            className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] shadow-2xl text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
