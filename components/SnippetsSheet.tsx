'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  FolderOpen,
  Link2,
  Pencil,
  Save,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildShareUrl,
  formatRelativeTime,
  type SavedSnippet,
  type SharePayload,
} from '@/lib/snippets';
import { playFeedback } from '@/lib/feedback';

export type SheetTab = 'saved' | 'share';

interface SnippetsSheetProps {
  open: boolean;
  initialTab: SheetTab;
  snippets: SavedSnippet[];
  currentPayload: SharePayload;
  activeSnippetId: string | null;
  activeSnippetTitle: string;
  onClose: () => void;
  onSaveNew: (title: string) => void;
  onUpdateExisting: (id: string, title: string) => void;
  onLoadSnippet: (snippet: SavedSnippet) => void;
  onRenameSnippet: (id: string, title: string) => void;
  onDeleteSnippet: (id: string) => void;
  onNotify: (message: string) => void;
}

export default function SnippetsSheet({
  open,
  initialTab,
  snippets,
  currentPayload,
  activeSnippetId,
  activeSnippetTitle,
  onClose,
  onSaveNew,
  onUpdateExisting,
  onLoadSnippet,
  onRenameSnippet,
  onDeleteSnippet,
  onNotify,
}: SnippetsSheetProps) {
  const [tab, setTab] = useState<SheetTab>(initialTab);
  const [titleDraft, setTitleDraft] = useState(activeSnippetTitle || 'My React Snippet');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const shareInfo = useMemo(() => {
    if (!open) return { url: '', encoded: '', kb: '0.0' };
    const { url, encoded } = buildShareUrl(currentPayload);
    const kb = (encoded.length / 1024).toFixed(1);
    return { url, encoded, kb };
  }, [open, currentPayload]);

  const filteredSnippets = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return snippets;
    return snippets.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.mode.toLowerCase().includes(q) ||
        Object.keys(s.files).some((f) => f.toLowerCase().includes(q))
    );
  }, [snippets, search]);

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const copyText = async (text: string, key: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      playFeedback('success');
      setCopiedKey(key);
      onNotify(message);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      playFeedback('error');
      onNotify('Unable to copy to clipboard');
    }
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = titleDraft.trim() || 'Untitled Snippet';
    onSaveNew(cleaned);
    setTitleDraft(cleaned);
  };

  const handleCommitRename = (id: string) => {
    const cleaned = editingTitle.trim();
    if (cleaned) {
      onRenameSnippet(id, cleaned);
      playFeedback('success');
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const handleApplyHash = () => {
    if (!shareInfo.encoded) return;
    window.history.replaceState(null, '', `#code=${shareInfo.encoded}`);
    playFeedback('success');
    onNotify('Updated address bar with shareable link');
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: currentPayload.title || 'React Compiler Snippet',
        text: 'Open this React Compiler snippet in your browser',
        url: shareInfo.url,
      });
      playFeedback('success');
    } catch {
      // User dismissed native share sheet
    }
  };

  const activeSnippet = snippets.find((s) => s.id === activeSnippetId) ?? null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => {
            playFeedback('tap');
            onClose();
          }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Saved snippets and code sharing"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 32, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg max-h-[86dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden pb-safe"
          >
            {/* Mobile Drag Handle */}
            <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mt-3 sm:hidden shrink-0" />

            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-3 ios-hairline-b shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center">
                  {tab === 'saved' ? (
                    <Bookmark className="w-4 h-4 text-[var(--accent-primary)]" />
                  ) : (
                    <Share2 className="w-4 h-4 text-[var(--accent-primary)]" />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-primary)] leading-tight">
                    Snippets &amp; Sharing
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Local saves · Encoded URL sharing
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playFeedback('tap');
                  onClose();
                }}
                aria-label="Close"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* iOS Segmented Tab Switcher */}
            <div className="px-5 pt-3.5 shrink-0">
              <div
                role="tablist"
                aria-label="Snippets and sharing tabs"
                className="relative grid grid-cols-2 p-1 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
              >
                {(
                  [
                    { id: 'saved', label: `Saved (${snippets.length})`, icon: Bookmark },
                    { id: 'share', label: 'Share Link', icon: Link2 },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => {
                        if (tab !== item.id) playFeedback('select');
                        setTab(item.id);
                      }}
                      className={`relative z-10 min-h-[38px] flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="snippets-sheet-tab"
                          transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                          className="absolute inset-0 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-xs -z-10"
                        />
                      )}
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body */}
            <div className="ios-scroll flex-1 min-h-0 overflow-y-auto px-5 py-4">
              {tab === 'saved' ? (
                <div className="space-y-4">
                  {/* Save Current Workspace Form */}
                  <form
                    onSubmit={handleSaveSubmit}
                    className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 space-y-2.5"
                  >
                    <label
                      htmlFor="snippet-title-input"
                      className="block text-xs font-medium text-[var(--text-secondary)]"
                    >
                      Save current workspace locally
                    </label>
                    <input
                      id="snippet-title-input"
                      type="text"
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      placeholder="Enter a snippet name..."
                      className="w-full h-10 rounded-xl px-3 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-primary)]"
                    />
                    <div className="flex flex-wrap gap-2">
                      {activeSnippet && (
                        <button
                          type="button"
                          onClick={() => onUpdateExisting(activeSnippet.id, titleDraft)}
                          className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--border-strong)] text-xs font-semibold cursor-pointer active:scale-[0.98] transition-all"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Update</span>
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-fg)] text-xs font-semibold cursor-pointer active:scale-[0.98] transition-all"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>{activeSnippet ? 'Save Copy' : 'Save Snippet'}</span>
                      </button>
                    </div>
                  </form>

                  {/* Search Filter (shown when 3+ snippets exist) */}
                  {snippets.length >= 3 && (
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Filter saved snippets..."
                        className="w-full h-9 rounded-xl pl-9 pr-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-primary)]"
                      />
                    </div>
                  )}

                  {/* Saved List */}
                  {filteredSnippets.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] py-8 px-4 text-center">
                      <FolderOpen className="w-6 h-6 text-[var(--text-muted)] mx-auto mb-2" />
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {snippets.length === 0 ? 'No saved snippets yet' : 'No matches found'}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">
                        {snippets.length === 0
                          ? 'Save snapshots of your playground files to reload them anytime.'
                          : 'Try a different search term.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredSnippets.map((item) => {
                        const isActive = item.id === activeSnippetId;
                        const fileCount = Object.keys(item.files).length;
                        const isEditing = editingId === item.id;

                        return (
                          <div
                            key={item.id}
                            className={`rounded-2xl p-3.5 border transition-colors ${
                              isActive
                                ? 'bg-[var(--accent-soft)] border-[var(--border-strong)]'
                                : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                            }`}
                          >
                            {isEditing ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  handleCommitRename(item.id);
                                }}
                                className="flex items-center gap-2"
                              >
                                <input
                                  type="text"
                                  autoFocus
                                  value={editingTitle}
                                  onChange={(e) => setEditingTitle(e.target.value)}
                                  className="flex-1 h-9 rounded-lg px-2.5 bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-xs text-[var(--text-primary)] outline-none"
                                />
                                <button
                                  type="submit"
                                  className="h-9 px-3 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-fg)] text-xs font-semibold cursor-pointer"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="h-9 px-2 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <div className="flex items-start justify-between gap-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onLoadSnippet(item);
                                    onClose();
                                  }}
                                  className="text-left flex-1 min-w-0 cursor-pointer"
                                >
                                  <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                                    {item.title}
                                    {isActive ? ' · Current' : ''}
                                  </div>
                                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5 tabular-nums">
                                    {item.mode.toUpperCase()} · {fileCount}{' '}
                                    {fileCount === 1 ? 'file' : 'files'} ·{' '}
                                    {formatRelativeTime(item.updatedAt)}
                                  </div>
                                </button>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    title="Load snippet"
                                    aria-label={`Load ${item.title}`}
                                    onClick={() => {
                                      onLoadSnippet(item);
                                      onClose();
                                    }}
                                    className="px-2.5 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                                  >
                                    Load
                                  </button>
                                  <button
                                    type="button"
                                    title="Copy share link"
                                    aria-label={`Copy share link for ${item.title}`}
                                    onClick={() => {
                                      const { url } = buildShareUrl({
                                        title: item.title,
                                        mode: item.mode,
                                        tailwindEnabled: item.tailwindEnabled,
                                        enabledPackages: item.enabledPackages,
                                        files: item.files,
                                        activeFile: item.activeFile,
                                      });
                                      void copyText(url, item.id, `Copied link for "${item.title}"`);
                                    }}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                                  >
                                    {copiedKey === item.id ? (
                                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    ) : (
                                      <Link2 className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    title="Rename snippet"
                                    aria-label={`Rename ${item.title}`}
                                    onClick={() => {
                                      playFeedback('tap');
                                      setEditingId(item.id);
                                      setEditingTitle(item.title);
                                    }}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    title="Delete snippet"
                                    aria-label={`Delete ${item.title}`}
                                    onClick={() => onDeleteSnippet(item.id)}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-red-500/15 hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        Encoded shareable URL
                      </span>
                      <span className="text-[11px] font-mono-ios text-[var(--text-muted)] tabular-nums">
                        {Object.keys(currentPayload.files).length} files · {shareInfo.kb} KB
                      </span>
                    </div>
                    <textarea
                      readOnly
                      rows={4}
                      value={shareInfo.url}
                      onFocus={(e) => e.currentTarget.select()}
                      aria-label="Shareable URL"
                      className="ios-scroll w-full rounded-xl p-3 bg-[var(--editor-bg)] border border-[var(--border-hairline)] text-[11px] font-mono-ios text-[var(--text-primary)] outline-none resize-none break-all"
                    />
                    <p className="text-[11px] text-[var(--text-muted)] mt-2.5 leading-relaxed">
                      Everything—your files, {currentPayload.mode.toUpperCase()} mode, Tailwind setting, and CDN packages—is encoded right into the URL hash with no server storage required.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={() => void copyText(shareInfo.url, 'main-share', 'Shareable URL copied')}
                      className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-fg)] text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer"
                    >
                      {copiedKey === 'main-share' ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copied URL</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleApplyHash}
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-hairline)] text-sm font-medium active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Set Bar URL</span>
                    </button>
                  </div>

                  {canNativeShare && (
                    <button
                      type="button"
                      onClick={() => void handleNativeShare()}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)] border border-[var(--border-strong)] text-sm font-semibold active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Share via Device Sheet</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
