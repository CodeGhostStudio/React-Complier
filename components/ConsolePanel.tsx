'use client';

import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  ChevronRight,
  Copy,
  Info,
  Terminal,
  Trash2,
} from 'lucide-react';
import { playFeedback } from '@/lib/feedback';

export type LogLevel = 'log' | 'info' | 'warn' | 'error';

export interface ConsoleEntry {
  id: number;
  level: LogLevel;
  message: string;
  time: string;
}

type LogFilter = 'all' | 'log' | 'warn' | 'error';

interface ConsolePanelProps {
  logs: ConsoleEntry[];
  onClear: () => void;
  onEval: (expression: string) => void;
}

export default function ConsolePanel({ logs, onClear, onEval }: ConsolePanelProps) {
  const [filter, setFilter] = useState<LogFilter>('all');
  const [replInput, setReplInput] = useState('');
  const [copied, setCopied] = useState(false);

  const counts = {
    all: logs.length,
    log: logs.filter((l) => l.level === 'log' || l.level === 'info').length,
    warn: logs.filter((l) => l.level === 'warn').length,
    error: logs.filter((l) => l.level === 'error').length,
  };

  const filtered = logs.filter((entry) => {
    if (filter === 'all') return true;
    if (filter === 'log') return entry.level === 'log' || entry.level === 'info';
    return entry.level === filter;
  });

  const handleCopyLogs = async () => {
    if (filtered.length === 0) return;
    const text = filtered.map((l) => `[${l.time}] [${l.level.toUpperCase()}] ${l.message}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      playFeedback('success');
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      playFeedback('error');
    }
  };

  const handleSubmitRepl = (e: React.FormEvent) => {
    e.preventDefault();
    const expr = replInput.trim();
    if (!expr) return;
    playFeedback('tap');
    onEval(expr);
    setReplInput('');
  };

  const getLevelMeta = (level: LogLevel) => {
    switch (level) {
      case 'error':
        return {
          icon: AlertCircle,
          label: 'Error',
          color: 'text-red-400',
          rowBg: 'bg-red-500/8',
        };
      case 'warn':
        return {
          icon: AlertTriangle,
          label: 'Warn',
          color: 'text-amber-400',
          rowBg: 'bg-amber-500/8',
        };
      case 'info':
        return {
          icon: Info,
          label: 'Info',
          color: 'text-sky-400',
          rowBg: '',
        };
      default:
        return {
          icon: Terminal,
          label: 'Log',
          color: 'text-[var(--text-muted)]',
          rowBg: '',
        };
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0" style={{ backgroundColor: 'var(--editor-bg)' }}>
      {/* Console Filter Toolbar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 ios-hairline-b bg-[var(--bg-elevated)] shrink-0">
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-[var(--bg-subtle)]/70 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'log', label: 'Logs' },
              { id: 'warn', label: 'Warnings' },
              { id: 'error', label: 'Errors' },
            ] as const
          ).map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (filter !== item.id) playFeedback('select');
                  setFilter(item.id);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
                  active
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label} {counts[item.id] > 0 ? `(${counts[item.id]})` : ''}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleCopyLogs}
            disabled={filtered.length === 0}
            title="Copy console output"
            aria-label="Copy console output"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-35 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              playFeedback('tap');
              onClear();
            }}
            disabled={logs.length === 0}
            title="Clear console"
            aria-label="Clear console"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-35 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Log Output List */}
      <div className="ios-scroll flex-1 min-h-0 overflow-y-auto px-3 py-2 font-mono-ios text-xs space-y-1">
        {filtered.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center py-6 px-4 text-[var(--text-muted)] text-xs">
            {logs.length === 0
              ? 'Console output, warnings, and compile errors appear here automatically.'
              : 'No entries match this filter.'}
          </div>
        ) : (
          filtered.map((entry) => {
            const meta = getLevelMeta(entry.level);
            const Icon = meta.icon;
            return (
              <div
                key={entry.id}
                className={`flex items-start gap-2.5 px-2.5 py-1.5 rounded-lg ${meta.rowBg}`}
              >
                <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${meta.color}`} aria-hidden="true" />
                <span className="text-[var(--text-muted)] shrink-0 tabular-nums">{entry.time}</span>
                <span className={`sr-only`}>{meta.label}:</span>
                <span className="whitespace-pre-wrap break-words flex-1 text-[var(--text-primary)] leading-relaxed">
                  {entry.message}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Interactive REPL Input */}
      <form
        onSubmit={handleSubmitRepl}
        className="flex items-center gap-2 px-3 py-2 ios-hairline-t bg-[var(--bg-elevated)] shrink-0"
      >
        <ChevronRight className="w-4 h-4 text-[var(--accent-primary)] shrink-0" aria-hidden="true" />
        <input
          type="text"
          value={replInput}
          onChange={(e) => setReplInput(e.target.value)}
          placeholder="Evaluate JS in preview (e.g. 2 + 2 or document.title)"
          aria-label="Evaluate JavaScript expression in preview"
          className="flex-1 min-w-0 bg-transparent text-xs font-mono-ios text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none"
        />
        <button
          type="submit"
          disabled={!replInput.trim()}
          className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] disabled:opacity-35 hover:brightness-110 transition-all cursor-pointer shrink-0"
        >
          Run
        </button>
      </form>
    </div>
  );
}
