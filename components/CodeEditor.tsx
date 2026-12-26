'use client';

import { useMemo, useRef } from 'react';
import { getTokenColor, tokenizeCode } from '@/lib/syntaxHighlight';

interface CodeEditorProps {
  value: string;
  filename: string;
  isDarkMode: boolean;
  fontSize?: number;
  onChange: (next: string) => void;
  onRunShortcut: () => void;
}

export default function CodeEditor({
  value,
  filename,
  isDarkMode,
  fontSize = 13,
  onChange,
  onRunShortcut,
}: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const highlightRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const lines = useMemo(() => value.split('\n'), [value]);
  const tokens = useMemo(() => tokenizeCode(value, filename), [value, filename]);

  const handleScroll = () => {
    const el = textareaRef.current;
    if (!el) return;
    if (highlightRef.current) {
      highlightRef.current.scrollTop = el.scrollTop;
      highlightRef.current.scrollLeft = el.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = el.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'Enter' || e.key.toLowerCase() === 's')) {
      e.preventDefault();
      onRunShortcut();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${value.slice(0, start)}  ${value.slice(end)}`;
      onChange(updated);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  };

  const lineHeight = Math.round(fontSize * 1.62);

  return (
    <div
      className="relative flex flex-1 min-h-0 overflow-hidden font-mono-ios"
      style={{
        backgroundColor: 'var(--editor-bg)',
        fontSize: `${fontSize}px`,
        lineHeight: `${lineHeight}px`,
      }}
    >
      {/* Synchronized Line Number Gutter */}
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="select-none overflow-hidden py-4 px-3 text-right shrink-0 ios-hairline-r"
        style={{
          backgroundColor: 'var(--gutter-bg)',
          color: 'var(--text-muted)',
          minWidth: lines.length >= 100 ? '3.4rem' : '2.8rem',
          fontSize: `${Math.max(11, fontSize - 1)}px`,
          lineHeight: `${lineHeight}px`,
        }}
      >
        {lines.map((_, i) => (
          <div key={i} className="tabular-nums">
            {i + 1}
          </div>
        ))}
      </div>

      {/* Layered Highlight Pre + Transparent Interactive Textarea */}
      <div className="relative flex-1 min-w-0 min-h-0 overflow-hidden">
        <pre
          ref={highlightRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-0 p-4 overflow-hidden whitespace-pre font-mono-ios"
          style={{
            color: 'var(--text-primary)',
            fontSize: `${fontSize}px`,
            lineHeight: `${lineHeight}px`,
            tabSize: 2,
          }}
        >
          {tokens.map((token, idx) => {
            const color = getTokenColor(token.kind, isDarkMode);
            if (!color) return token.text;
            return (
              <span key={idx} style={{ color }}>
                {token.text}
              </span>
            );
          })}
          {value.endsWith('\n') ? ' ' : ''}
        </pre>

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label={`Code editor for ${filename}`}
          placeholder={`Write your ${filename} code here...`}
          className="ios-scroll absolute inset-0 w-full h-full m-0 p-4 bg-transparent text-transparent outline-none resize-none overflow-auto whitespace-pre font-mono-ios"
          style={{
            caretColor: 'var(--accent-primary)',
            fontSize: `${fontSize}px`,
            lineHeight: `${lineHeight}px`,
            tabSize: 2,
          }}
        />
      </div>
    </div>
  );
}
