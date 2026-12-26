export interface DocSection {
  id: string;
  category: 'Core' | 'Workflow' | 'PWA';
  title: string;
  summary: string;
  body: string[];
  code?: {
    filename: string;
    content: string;
    tryable?: boolean;
  };
  tips?: string[];
}

export const DOC_CATEGORIES = ['All', 'Core', 'Workflow', 'PWA'] as const;
export type DocCategory = (typeof DOC_CATEGORIES)[number];

export const DOC_SECTIONS: DocSection[] = [
  {
    id: 'getting-started',
    category: 'Core',
    title: 'Getting Started',
    summary: 'Write, transpile, and preview React components directly inside your browser with zero setup.',
    body: [
      'React Compiler runs entirely client-side inside a sandboxed preview frame. Open the Compiler tab to start editing the preloaded Interactive Counter project immediately.',
      'Changes auto-compile after a short debounce whenever Auto-Run is enabled. You can also turn Auto-Run off and trigger builds manually with the Run button or Cmd/Ctrl + Enter.',
    ],
    code: {
      filename: 'App.tsx',
      tryable: true,
      content: `import React, { useState } from 'react';

export default function App() {
  const [message, setMessage] = useState('Hello from React Compiler');

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="rounded-3xl border border-[#E8BA7D]/25 bg-[#1D140D] p-8 text-center max-w-sm w-full">
        <h1 className="text-xl font-bold mb-3">{message}</h1>
        <button
          type="button"
          onClick={() => {
            setMessage('Compiled live in your browser!');
            console.log('Button clicked');
          }}
          className="px-5 py-2.5 rounded-2xl bg-[#E8BA7D] text-[#180F08] font-semibold text-sm cursor-pointer"
        >
          Update Greeting
        </button>
      </div>
    </div>
  );
}`,
    },
  },
  {
    id: 'babel-typescript',
    category: 'Core',
    title: 'Babel Transpiler (TypeScript & JSX)',
    summary: 'Switch seamlessly between TSX and JSX presets with automatic module normalization.',
    body: [
      'Use the TSX / JSX toggle in the playground toolbar to select the active Babel preset. In TSX mode, full TypeScript interfaces, generics, union types, and typed hooks are supported out of the box.',
      'Common React imports such as import React, { useState, useEffect } from "react" and export default function App() are automatically normalized so pasted code runs without bundler configuration.',
    ],
    code: {
      filename: 'App.tsx',
      tryable: true,
      content: `import React, { useState } from 'react';

type Status = 'idle' | 'ready' | 'done';

interface CardProps {
  title: string;
  status: Status;
}

function StatusCard({ title, status }: CardProps) {
  return (
    <div className="rounded-2xl border border-[#E8BA7D]/20 bg-black/25 p-5">
      <div className="text-xs text-[#C6AF96] mb-1">Status: {status}</div>
      <div className="text-lg font-semibold">{title}</div>
    </div>
  );
}

export default function App() {
  const [status, setStatus] = useState<Status>('ready');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
      <StatusCard title="Typed Component" status={status} />
      <button
        type="button"
        onClick={() => setStatus(status === 'ready' ? 'done' : 'ready')}
        className="px-4 py-2 rounded-xl bg-[#E8BA7D] text-[#180F08] text-sm font-semibold cursor-pointer"
      >
        Toggle Status
      </button>
    </div>
  );
}`,
    },
  },
  {
    id: 'tailwind-styling',
    category: 'Core',
    title: 'Built-in Tailwind CSS & Custom CSS',
    summary: 'Style prototypes with utility classes alongside a dedicated styles.css file.',
    body: [
      'Tailwind CSS is enabled by default inside the preview iframe. You can toggle it off anytime from the toolbar to inspect raw custom CSS styling.',
      'Anything placed in styles.css is injected directly into the preview document head, making custom keyframes, gradients, and CSS variables work smoothly alongside Tailwind utilities.',
    ],
    code: {
      filename: 'styles.css',
      tryable: false,
      content: `.amber-surface {
  background: rgba(232, 186, 125, 0.08);
  border: 1px solid rgba(232, 186, 125, 0.22);
  backdrop-filter: blur(16px);
}

.amber-glow {
  box-shadow: 0 20px 60px -20px rgba(212, 154, 85, 0.28);
}`,
    },
  },
  {
    id: 'multi-file-workspace',
    category: 'Workflow',
    title: 'Multi-File Workspace',
    summary: 'Organize reusable components and stylesheets across multiple editor tabs.',
    body: [
      'Use the tab bar at the top of the editor to switch between App.tsx, sibling component files, and styles.css. Tap the + button to create additional .tsx, .jsx, or .css files.',
      'Helper component files are automatically bundled into the preview scope before App.tsx executes, so you can define reusable components cleanly without configuring relative bundlers.',
    ],
    tips: [
      'Keep your root entry component named App inside App.tsx or App.jsx.',
      'Custom files persist automatically in localStorage across browser refreshes.',
      'Use Reset to restore the current starter template at any time.',
    ],
  },
  {
    id: 'interactive-console',
    category: 'Workflow',
    title: 'Interactive Console & REPL',
    summary: 'Inspect logs, warnings, compile errors, and evaluate expressions directly inside the preview.',
    body: [
      'Every console.log, console.info, console.warn, and console.error call inside your React code is captured and displayed with tabular timestamps. Filter output by All, Logs, Warnings, or Errors.',
      'Compile errors and uncaught runtime exceptions show clearly in both the preview frame and the console panel with line numbers. Use the expression bar at the bottom of the console to evaluate JavaScript inside the live preview context.',
    ],
    code: {
      filename: 'App.tsx',
      tryable: true,
      content: `import React from 'react';

export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="flex flex-wrap gap-3 justify-center">
        <button
          type="button"
          onClick={() => console.log('Build payload', { ok: true, items: 3 })}
          className="px-4 py-2 rounded-xl bg-[#281B12] border border-[#E8BA7D]/25 text-sm cursor-pointer"
        >
          Emit Log
        </button>
        <button
          type="button"
          onClick={() => console.warn('Heads up: sample warning emitted')}
          className="px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-sm cursor-pointer"
        >
          Emit Warning
        </button>
        <button
          type="button"
          onClick={() => console.error('Sample error captured in console')}
          className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-400/40 text-red-200 text-sm cursor-pointer"
        >
          Emit Error
        </button>
      </div>
    </div>
  );
}`,
    },
  },
  {
    id: 'preview-sharing',
    category: 'Workflow',
    title: 'Responsive Preview, Shortcuts & Sharing',
    summary: 'Test across mobile, tablet, and desktop widths, share projects by link, or export HTML.',
    body: [
      'On desktop and tablet screens, drag the center divider to resize the editor and preview panes freely (double-click to reset to 50/50). On mobile screens, switch cleanly between Editor, Preview, and Console using the iOS segmented control.',
      'Use Share to encode your workspace files into a shareable URL hash, Download to save the active file, or Export HTML to generate a self-contained runnable HTML document.',
    ],
    tips: [
      'Cmd/Ctrl + Enter or Cmd/Ctrl + S compiles and refreshes the preview immediately.',
      'Tab inserts 2 spaces inside the code editor.',
      'Toggle X-Ray to briefly outline re-rendered elements in warm amber.',
    ],
  },
  {
    id: 'pwa-offline',
    category: 'PWA',
    title: 'Install as App & Offline Mode',
    summary: 'Add React Compiler to your iPhone, iPad, Android, or desktop home screen.',
    body: [
      'React Compiler ships with a Web App Manifest, standalone display mode, iOS safe-area insets, and a service worker that caches the app shell and previously loaded runtime assets.',
      'On Chrome, Edge, or Android, tap Install App when prompted. On iOS Safari, tap Share in the browser toolbar and choose Add to Home Screen to launch full-screen like a native app.',
    ],
    tips: [
      'First online load caches React, ReactDOM, Babel Standalone, and Tailwind for faster repeat launches.',
      'Your workspace edits remain saved locally even when offline.',
    ],
  },
];
