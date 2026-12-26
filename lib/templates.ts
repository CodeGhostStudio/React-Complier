export type CompilerMode = 'tsx' | 'jsx';

export interface PlaygroundTemplate {
  id: string;
  name: string;
  subtitle: string;
  mode: CompilerMode;
  files: Record<string, string>;
}

export interface CdnPackage {
  id: string;
  name: string;
  description: string;
  globalHint: string;
  url: string;
}

export const CDN_PACKAGES: CdnPackage[] = [
  {
    id: 'confetti',
    name: 'canvas-confetti',
    description: 'Particle celebration bursts',
    globalHint: 'window.confetti()',
    url: 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js',
  },
  {
    id: 'dayjs',
    name: 'dayjs',
    description: 'Lightweight date formatting',
    globalHint: 'window.dayjs()',
    url: 'https://cdn.jsdelivr.net/npm/dayjs@1.11.10/dayjs.min.js',
  },
  {
    id: 'lodash',
    name: 'lodash',
    description: 'Collection & array utilities',
    globalHint: 'window._',
    url: 'https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js',
  },
];

const SHARED_BUTTON_TSX = `import React from 'react';

interface ActionButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  ariaLabel?: string;
}

function ActionButton({
  children,
  onClick,
  variant = 'primary',
  ariaLabel,
}: ActionButtonProps) {
  const styles: Record<string, string> = {
    primary:
      'bg-gradient-to-b from-[#F0C68A] to-[#D49A55] text-[#180F08] font-semibold shadow-lg shadow-amber-900/30 hover:brightness-105',
    secondary:
      'bg-[#2C1E14] text-[#F7EFE3] border border-[#E8BA7D]/25 hover:bg-[#3A271A]',
    ghost:
      'bg-transparent text-[#C6AF96] border border-[#E8BA7D]/15 hover:bg-[#E8BA7D]/10 hover:text-[#F7EFE3]',
  };

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      className={\`px-5 py-2.5 rounded-2xl text-sm transition-all duration-150 active:scale-95 cursor-pointer select-none whitespace-nowrap \${styles[variant]}\`}
    >
      {children}
    </button>
  );
}
`;

const SHARED_CSS = `/* styles.css — automatically injected into the preview frame */
.amber-surface {
  background: rgba(232, 186, 125, 0.08);
  border: 1px solid rgba(232, 186, 125, 0.22);
  backdrop-filter: blur(16px);
}

.amber-glow {
  box-shadow: 0 20px 60px -20px rgba(212, 154, 85, 0.28);
}

.tabular {
  font-variant-numeric: tabular-nums;
}
`;

export const TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'counter',
    name: 'Interactive Counter',
    subtitle: 'TypeScript · Tailwind · Multi-file',
    mode: 'tsx',
    files: {
      'App.tsx': `import React, { useState, useEffect } from 'react';

interface HistoryEntry {
  value: number;
  delta: number;
  at: string;
}

export default function App() {
  const [count, setCount] = useState<number>(0);
  const [step, setStep] = useState<number>(1);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    console.log('Counter mounted · Ready to compile TypeScript & JSX');
  }, []);

  const updateCount = (delta: number) => {
    setCount((prev) => {
      const next = prev + delta;
      const at = new Date().toLocaleTimeString([], { hour12: false });
      console.log(\`Count updated: \${prev} → \${next} (delta \${delta > 0 ? '+' : ''}\${delta})\`);
      setHistory((h) => [{ value: next, delta, at }, ...h.slice(0, 3)]);
      return next;
    });
  };

  const reset = () => {
    console.info('Counter reset to 0');
    setCount(0);
    setHistory([]);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl amber-surface amber-glow p-7 text-center">
        <p className="text-xs tracking-wide text-[#C6AF96] mb-2">
          Live TypeScript · Tailwind CSS
        </p>
        <h1 className="text-2xl font-bold tracking-tight mb-6">
          Interactive Counter
        </h1>

        <div className="rounded-2xl bg-black/25 border border-[#E8BA7D]/15 py-7 mb-6">
          <div className="text-6xl font-bold tabular text-[#F0C68A] leading-none">
            {count}
          </div>
          <p className="text-xs text-[#9A8168] mt-3 tabular">
            Step size: {step}
          </p>
        </div>

        <div className="flex items-center justify-center gap-2 mb-5">
          {[1, 5, 10].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setStep(val)}
              className={\`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer \${
                step === val
                  ? 'bg-[#E8BA7D] text-[#180F08]'
                  : 'bg-[#281B12] text-[#C6AF96] hover:text-[#F7EFE3]'
              }\`}
            >
              Step {val}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2.5 flex-wrap">
          <ActionButton variant="secondary" onClick={() => updateCount(-step)}>
            − Decrease
          </ActionButton>
          <ActionButton variant="ghost" onClick={reset}>
            Reset
          </ActionButton>
          <ActionButton variant="primary" onClick={() => updateCount(step)}>
            + Increase
          </ActionButton>
        </div>

        {history.length > 0 && (
          <div className="mt-6 pt-4 border-t border-[#E8BA7D]/15 text-left">
            <p className="text-[11px] font-medium text-[#9A8168] mb-2">
              Recent activity
            </p>
            <div className="space-y-1.5">
              {history.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-xs text-[#C6AF96] tabular"
                >
                  <span>
                    {item.delta > 0 ? \`+\${item.delta}\` : item.delta} →{' '}
                    <strong className="text-[#F7EFE3]">{item.value}</strong>
                  </span>
                  <span className="text-[#9A8168]">{item.at}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
`,
      'ActionButton.tsx': SHARED_BUTTON_TSX,
      'styles.css': SHARED_CSS,
    },
  },
  {
    id: 'todo',
    name: 'Quick Tasks',
    subtitle: 'TypeScript state · Filtering · CRUD',
    mode: 'tsx',
    files: {
      'App.tsx': `import React, { useState } from 'react';

interface Task {
  id: number;
  title: string;
  done: boolean;
}

type FilterMode = 'all' | 'active' | 'done';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: 'Explore the live Babel compiler', done: true },
    { id: 2, title: 'Edit a Tailwind class and watch it update', done: false },
    { id: 3, title: 'Try evaluating an expression in the console', done: false },
  ]);
  const [draft, setDraft] = useState<string>('');
  const [filter, setFilter] = useState<FilterMode>('all');

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      console.warn('Cannot add an empty task');
      return;
    }
    const next: Task = { id: Date.now(), title: trimmed, done: false };
    setTasks((prev) => [next, ...prev]);
    setDraft('');
    console.log('Added task:', trimmed);
  };

  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    );
  };

  const removeTask = (id: number) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    console.log('Removed task id:', id);
  };

  const visible = tasks.filter((t) => {
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <div className="min-h-screen flex items-start justify-center p-6 pt-12">
      <div className="w-full max-w-lg rounded-3xl amber-surface p-6">
        <div className="flex items-baseline justify-between mb-5">
          <h1 className="text-xl font-bold tracking-tight">Quick Tasks</h1>
          <span className="text-xs text-[#C6AF96] tabular">
            {remaining} remaining
          </span>
        </div>

        <form onSubmit={addTask} className="flex gap-2 mb-4">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a task..."
            className="flex-1 rounded-2xl bg-black/30 border border-[#E8BA7D]/20 px-4 py-2.5 text-sm outline-none focus:border-[#E8BA7D]"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-2xl text-sm font-semibold bg-[#E8BA7D] text-[#180F08] active:scale-95 transition-transform cursor-pointer"
          >
            Add
          </button>
        </form>

        <div className="flex gap-1 p-1 rounded-xl bg-black/25 mb-4">
          {(['all', 'active', 'done'] as FilterMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilter(mode)}
              className={\`flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer \${
                filter === mode
                  ? 'bg-[#2E1F14] text-[#F0C68A]'
                  : 'text-[#9A8168] hover:text-[#F7EFE3]'
              }\`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {visible.length === 0 ? (
            <p className="text-center text-sm text-[#9A8168] py-8">
              No tasks in this view.
            </p>
          ) : (
            visible.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-black/20 border border-[#E8BA7D]/10"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                >
                  <span
                    className={\`w-5 h-5 rounded-full border flex items-center justify-center text-[11px] shrink-0 \${
                      task.done
                        ? 'bg-[#E8BA7D] border-[#E8BA7D] text-[#180F08]'
                        : 'border-[#E8BA7D]/40'
                    }\`}
                  >
                    {task.done ? '✓' : ''}
                  </span>
                  <span
                    className={\`text-sm \${
                      task.done ? 'line-through text-[#9A8168]' : ''
                    }\`}
                  >
                    {task.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => removeTask(task.id)}
                  aria-label="Delete task"
                  className="text-xs text-[#9A8168] hover:text-red-400 px-2 py-1 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
`,
      'styles.css': SHARED_CSS,
    },
  },
  {
    id: 'profile',
    name: 'Creator Profile',
    subtitle: 'Interactive card · Tailwind layout',
    mode: 'jsx',
    files: {
      'App.tsx': `import React, { useState } from 'react';

export default function App() {
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState(1248);

  const toggleFollow = () => {
    const next = !following;
    setFollowing(next);
    setFollowers((count) => (next ? count + 1 : count - 1));
    console.log(next ? 'Now following Alex Rivera' : 'Unfollowed Alex Rivera');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-3xl amber-surface amber-glow p-7">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F0C68A] to-[#8C5826] flex items-center justify-center text-2xl font-bold text-[#180F08] shrink-0">
            AR
          </div>
          <div>
            <h1 className="text-lg font-bold leading-snug">Alex Rivera</h1>
            <p className="text-xs text-[#C6AF96]">Design Engineer · San Francisco</p>
          </div>
        </div>

        <p className="text-sm leading-relaxed opacity-85 mb-6">
          Building tactile web interfaces, fast developer tooling, and accessible design systems with React and TypeScript.
        </p>

        <div className="grid grid-cols-3 gap-2 py-3.5 px-3 rounded-2xl bg-black/25 border border-[#E8BA7D]/15 mb-6 text-center tabular">
          <div>
            <div className="text-base font-bold">{followers.toLocaleString()}</div>
            <div className="text-[11px] text-[#9A8168]">Followers</div>
          </div>
          <div>
            <div className="text-base font-bold">84</div>
            <div className="text-[11px] text-[#9A8168]">Components</div>
          </div>
          <div>
            <div className="text-base font-bold">14</div>
            <div className="text-[11px] text-[#9A8168]">Packages</div>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleFollow}
          className={\`w-full py-3 rounded-2xl text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer \${
            following
              ? 'bg-[#281B12] border border-[#E8BA7D]/30 text-[#F7EFE3]'
              : 'bg-gradient-to-b from-[#F0C68A] to-[#D49A55] text-[#180F08]'
          }\`}
        >
          {following ? 'Following' : 'Follow'}
        </button>
      </div>
    </div>
  );
}
`,
      'styles.css': SHARED_CSS,
    },
  },
  {
    id: 'metrics',
    name: 'Build Metrics',
    subtitle: 'Interactive chart · Range toggle',
    mode: 'tsx',
    files: {
      'App.tsx': `import React, { useState } from 'react';

type Range = '7d' | '30d';

const SERIES: Record<Range, { label: string; ms: number }[]> = {
  '7d': [
    { label: 'Mon', ms: 42 },
    { label: 'Tue', ms: 38 },
    { label: 'Wed', ms: 51 },
    { label: 'Thu', ms: 33 },
    { label: 'Fri', ms: 29 },
    { label: 'Sat', ms: 35 },
    { label: 'Sun', ms: 27 },
  ],
  '30d': [
    { label: 'W1', ms: 48 },
    { label: 'W2', ms: 41 },
    { label: 'W3', ms: 36 },
    { label: 'W4', ms: 29 },
  ],
};

export default function App() {
  const [range, setRange] = useState<Range>('7d');
  const data = SERIES[range];
  const max = Math.max(...data.map((d) => d.ms));
  const avg = Math.round(data.reduce((sum, d) => sum + d.ms, 0) / data.length);

  const handleRange = (next: Range) => {
    setRange(next);
    console.log(\`Switched build range to \${next} (avg \${Math.round(SERIES[next].reduce((s, d) => s + d.ms, 0) / SERIES[next].length)}ms)\`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-lg rounded-3xl amber-surface p-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-lg font-bold tracking-tight">Compile Speed</h1>
            <p className="text-xs text-[#C6AF96] tabular">Average: {avg} ms per build</p>
          </div>
          <div className="flex p-1 rounded-xl bg-black/25">
            {(['7d', '30d'] as Range[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleRange(key)}
                className={\`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors \${
                  range === key ? 'bg-[#E8BA7D] text-[#180F08]' : 'text-[#9A8168]'
                }\`}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-end gap-3 h-44 pt-4">
          {data.map((point) => {
            const heightPct = Math.max(14, Math.round((point.ms / max) * 100));
            return (
              <div key={point.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] text-[#C6AF96] tabular">{point.ms}ms</span>
                <div
                  className="w-full rounded-t-xl bg-gradient-to-t from-[#9E6528] to-[#F0C68A] transition-all duration-300"
                  style={{ height: \`\${heightPct}%\` }}
                />
                <span className="text-[11px] text-[#9A8168]">{point.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
`,
      'styles.css': SHARED_CSS,
    },
  },
];
