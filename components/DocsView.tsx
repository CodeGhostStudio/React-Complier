'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Copy, Play, Search, X } from 'lucide-react';
import { DOC_CATEGORIES, DOC_SECTIONS, type DocCategory, type DocSection } from '@/lib/docs';
import { getTokenColor, tokenizeCode } from '@/lib/syntaxHighlight';
import { playFeedback } from '@/lib/feedback';

interface DocsViewProps {
  isDarkMode: boolean;
  onTryExample: (filename: string, content: string) => void;
  onOpenCompiler: () => void;
}

export default function DocsView({ isDarkMode, onTryExample, onOpenCompiler }: DocsViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<DocCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOC_SECTIONS.filter((section) => {
      if (category !== 'All' && section.category !== category) return false;
      if (!q) return true;
      const haystack = [
        section.title,
        section.summary,
        section.category,
        ...section.body,
        ...(section.tips ?? []),
        section.code?.content ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, category]);

  const handleCopySnippet = async (section: DocSection) => {
    if (!section.code) return;
    try {
      await navigator.clipboard.writeText(section.code.content);
      playFeedback('success');
      setCopiedId(section.id);
      setTimeout(() => setCopiedId((cur) => (cur === section.id ? null : cur)), 1800);
    } catch {
      playFeedback('error');
    }
  };

  const scrollToSection = (id: string) => {
    playFeedback('select');
    const el = document.getElementById(`doc-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-28 md:pb-16">
      {/* Header & Search */}
      <div className="pb-6 ios-hairline-b mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Documentation
            </h1>
            <p className="text-sm sm:text-[15px] text-[var(--text-secondary)] mt-1.5 max-w-xl">
              Quick-reference guide for compiling TypeScript and JSX, styling with Tailwind CSS, using the interactive console, and installing the app.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playFeedback('tap');
              onOpenCompiler();
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 rounded-2xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-fg)] font-semibold text-sm active:scale-[0.97] transition-all cursor-pointer self-start md:self-auto whitespace-nowrap shrink-0"
          >
            <span>Open Compiler</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides, shortcuts, Babel, Tailwind, console..."
              aria-label="Search documentation"
              className="w-full h-11 rounded-2xl pl-10 pr-10 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent-primary)] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  playFeedback('tap');
                  setQuery('');
                }}
                aria-label="Clear search"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter Segmented Control */}
          <div
            role="group"
            aria-label="Filter documentation category"
            className="flex items-center p-1 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] shrink-0 overflow-x-auto"
          >
            {DOC_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    if (category !== cat) playFeedback('select');
                    setCategory(cat);
                  }}
                  className={`relative px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Layout: TOC + Articles */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 items-start">
        {/* Sticky Table of Contents */}
        <aside className="hidden lg:block sticky top-[76px]">
          <p className="text-xs font-semibold text-[var(--text-muted)] mb-3 px-2">
            On this page
          </p>
          <nav className="space-y-0.5" aria-label="Documentation sections">
            {filteredSections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => scrollToSection(section.id)}
                className="w-full text-left px-3 py-2 rounded-xl text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer truncate"
              >
                {section.title}
              </button>
            ))}
          </nav>
        </aside>

        {/* Filtered Sections */}
        <div className="space-y-6 min-w-0">
          {filteredSections.length === 0 ? (
            <div className="ios-card rounded-3xl p-10 text-center">
              <p className="text-base font-semibold text-[var(--text-primary)] mb-1">
                No matching guides found
              </p>
              <p className="text-sm text-[var(--text-secondary)] mb-5">
                Try searching for &ldquo;Babel&rdquo;, &ldquo;Tailwind&rdquo;, &ldquo;console&rdquo;, or &ldquo;install&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] hover:brightness-110 transition-all cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            filteredSections.map((section, idx) => (
              <motion.article
                key={section.id}
                id={`doc-${section.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: idx * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="ios-card rounded-3xl p-6 sm:p-7 scroll-mt-24"
              >
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-2">
                  <span>{section.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Reference</span>
                </div>

                <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)] mb-2">
                  {section.title}
                </h2>
                <p className="text-sm font-medium text-[var(--accent-primary)] mb-4">
                  {section.summary}
                </p>

                <div className="space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {section.body.map((paragraph, pIdx) => (
                    <p key={pIdx}>{paragraph}</p>
                  ))}
                </div>

                {section.tips && section.tips.length > 0 && (
                  <ul className="mt-4 space-y-2 text-sm text-[var(--text-secondary)] pt-4 ios-hairline-t">
                    {section.tips.map((tip, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-2.5">
                        <span className="text-[var(--accent-primary)] font-bold leading-relaxed">·</span>
                        <span className="leading-relaxed">{tip}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.code && (
                  <div className="mt-5 rounded-2xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--editor-bg)]">
                    <div className="flex items-center justify-between gap-2 px-4 py-2 ios-hairline-b bg-[var(--bg-subtle)]/40">
                      <span className="text-xs font-mono-ios text-[var(--text-secondary)]">
                        {section.code.filename}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {section.code.tryable && (
                          <button
                            type="button"
                            onClick={() => {
                              playFeedback('success');
                              onTryExample(section.code!.filename, section.code!.content);
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Try in Compiler</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopySnippet(section)}
                          aria-label={`Copy ${section.code.filename} example`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                        >
                          {copiedId === section.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <pre className="ios-scroll p-4 text-xs font-mono-ios leading-relaxed overflow-x-auto m-0">
                      {tokenizeCode(section.code.content, section.code.filename).map((tok, i) => {
                        const color = getTokenColor(tok.kind, isDarkMode);
                        return color ? (
                          <span key={i} style={{ color }}>
                            {tok.text}
                          </span>
                        ) : (
                          tok.text
                        );
                      })}
                    </pre>
                  </div>
                )}
              </motion.article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
