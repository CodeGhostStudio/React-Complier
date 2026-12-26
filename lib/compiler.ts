import { CDN_PACKAGES, type CompilerMode } from './templates';

export interface CompileOptions {
  files: Record<string, string>;
  mode: CompilerMode;
  tailwindEnabled: boolean;
  isDarkMode: boolean;
  enabledPackages: string[];
  xRayEnabled?: boolean;
}

/**
 * Normalizes ES module imports/exports so standard React files paste cleanly
 * into the in-browser Babel Standalone compiler without bundler errors.
 */
function prepareModuleSource(raw: string, isEntry: boolean): string {
  let code = raw;

  // Strip CSS side-effect imports (styles.css is injected automatically)
  code = code.replace(/^\s*import\s+['"][^'"]+\.css['"];?\s*$/gm, '');

  // Strip React imports and rely on the injected React / hook globals
  code = code.replace(
    /^\s*import\s+(?:type\s+)?(?:[\s\S]*?)\s+from\s+['"]react(?:-dom)?(?:\/client)?['"];?\s*$/gm,
    ''
  );

  // Strip relative local file imports because sibling files are concatenated into scope
  code = code.replace(
    /^\s*import\s+(?:type\s+)?(?:[\s\S]*?)\s+from\s+['"]\.\.?\/[^'"]+['"];?\s*$/gm,
    ''
  );

  // Strip standalone type imports
  code = code.replace(/^\s*import\s+type\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];?\s*$/gm, '');

  // Unwrap `export default function Name` / `export default class Name` / `export function`
  code = code.replace(/^\s*export\s+default\s+function\s+/gm, 'function ');
  code = code.replace(/^\s*export\s+default\s+class\s+/gm, 'class ');
  if (isEntry) {
    code = code.replace(/^\s*export\s+default\s+/gm, 'const __DefaultExport__ = ');
  } else {
    // Avoid duplicate `__DefaultExport__` declarations when multiple helper files exist
    code = code.replace(/^\s*export\s+default\s+[A-Za-z_$][A-Za-z0-9_$]*;?\s*$/gm, '');
  }
  code = code.replace(/^\s*export\s+(?=(?:const|let|var|function|class|interface|type|enum)\b)/gm, '');

  return code;
}

function buildCombinedSource(files: Record<string, string>): { jsCode: string; cssCode: string } {
  const cssParts: string[] = [];
  const helperParts: string[] = [];
  let entryPart = '';

  const entryNames = ['App.tsx', 'App.jsx', 'index.tsx', 'index.jsx'];
  const fileEntries = Object.entries(files);
  const entryKey =
    fileEntries.find(([name]) => entryNames.includes(name))?.[0] ??
    fileEntries.find(([name]) => !name.endsWith('.css'))?.[0] ??
    '';

  for (const [name, content] of fileEntries) {
    if (name.endsWith('.css')) {
      cssParts.push(`/* ${name} */\n${content}`);
    } else if (name === entryKey) {
      entryPart = prepareModuleSource(content, true);
    } else if (name.endsWith('.tsx') || name.endsWith('.ts') || name.endsWith('.jsx') || name.endsWith('.js')) {
      helperParts.push(`// ${name}\n${prepareModuleSource(content, false)}`);
    }
  }

  return {
    jsCode: `${helperParts.join('\n\n')}\n\n${entryPart}`,
    cssCode: cssParts.join('\n\n'),
  };
}

export function buildPreviewSrcDoc(options: CompileOptions): string {
  const { files, mode, tailwindEnabled, isDarkMode, enabledPackages, xRayEnabled = false } = options;

  const bgColor = isDarkMode ? '#140D08' : '#F7F1E8';
  const textColor = isDarkMode ? '#F7EFE3' : '#24160D';
  const { jsCode, cssCode } = buildCombinedSource(files);

  // Escape closing script/style tags inside user code so they never prematurely break HTML boundaries
  const safeJsCode = jsCode.replace(/<\/script/gi, '<\\/script');
  const safeCssCode = cssCode.replace(/<\/style/gi, '<\\/style');

  const packageScripts = CDN_PACKAGES.filter((pkg) => enabledPackages.includes(pkg.id))
    .map((pkg) => `<script src="${pkg.url}"></script>`)
    .join('\n');

  const tailwindScript = tailwindEnabled
    ? `<script src="https://cdn.tailwindcss.com"></script>`
    : '';

  const babelPresets = mode === 'tsx' ? 'react,typescript' : 'react';

  // Ensure TS files have explicit filename so Babel enables TypeScript parsing properly
  const filename = mode === 'tsx' ? 'App.tsx' : 'App.jsx';

  return `<!DOCTYPE html>
<html lang="en" class="${isDarkMode ? 'dark' : ''}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${tailwindScript}
  ${packageScripts}
  <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <style>
    html, body {
      margin: 0;
      padding: 0;
      min-height: 100%;
      background: ${bgColor};
      color: ${textColor};
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif;
      transition: background 0.2s ease, color 0.2s ease;
      -webkit-font-smoothing: antialiased;
    }
    ${safeCssCode}
    .rc-error {
      margin: 16px;
      padding: 16px 18px;
      border-radius: 16px;
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(248, 113, 113, 0.35);
      color: ${isDarkMode ? '#FCA5A5' : '#991B1B'};
      font-family: "SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      line-height: 1.55;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .rc-error strong {
      display: block;
      margin-bottom: 6px;
      font-size: 13px;
    }
    ${
      xRayEnabled
        ? `@keyframes rcFlash { 0% { outline: 1.5px solid #E8BA7D; outline-offset: -1px; } 100% { outline: 1.5px solid transparent; } }
           #root * { animation: rcFlash 0.55s ease-out; }`
        : ''
    }
  </style>
  <script>
    (function () {
      const CHANNEL = 'react-compiler-preview';
      const serialize = (val) => {
        if (typeof val === 'string') return val;
        if (val instanceof Error) return val.name + ': ' + val.message;
        if (typeof val === 'undefined') return 'undefined';
        if (typeof val === 'function') return '[Function ' + (val.name || 'anonymous') + ']';
        try {
          return JSON.stringify(val, null, 2);
        } catch (e) {
          return String(val);
        }
      };

      const send = (level, args, extra) => {
        try {
          const message = Array.from(args).map(serialize).join(' ');
          window.parent.postMessage(
            Object.assign({ source: CHANNEL, level, message }, extra || {}),
            '*'
          );
        } catch (e) {}
      };

      ['log', 'info', 'warn', 'error'].forEach((level) => {
        const orig = console[level];
        console[level] = function () {
          send(level, arguments);
          if (orig) orig.apply(console, arguments);
        };
      });

      window.addEventListener('error', (event) => {
        const detail = event.lineno
          ? event.message + ' (line ' + event.lineno + ')'
          : event.message || 'Runtime error';
        send('error', [detail], { type: 'compile-error' });
      });

      window.addEventListener('unhandledrejection', (event) => {
        send('error', ['Unhandled Promise Rejection: ' + serialize(event.reason)], {
          type: 'compile-error',
        });
      });

      window.addEventListener('message', (event) => {
        if (!event.data || event.data.source !== 'react-compiler-repl') return;
        const code = event.data.code;
        try {
          const result = (0, eval)(code);
          send('info', ['← ' + serialize(result)]);
        } catch (err) {
          send('error', [err instanceof Error ? err.message : String(err)]);
        }
      });

      window.__RC_SEND__ = send;
    })();
  </script>
</head>
<body>
  <div id="root"></div>
  <script type="text/plain" id="__rc_source__">${safeJsCode}</script>
  <script>
    (function () {
      const rootEl = document.getElementById('root');
      const showError = (title, message) => {
        window.__RC_SEND__('error', [message], { type: 'compile-error' });
        rootEl.innerHTML =
          '<div class="rc-error"><strong>' + title + '</strong>' +
          message.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') +
          '</div>';
      };

      const started = performance.now();

      try {
        if (typeof React === 'undefined' || typeof ReactDOM === 'undefined' || typeof Babel === 'undefined') {
          showError(
            'Runtime Unavailable Offline',
            'React or Babel could not load from the CDN. Reconnect once so the Service Worker can cache them for offline use.'
          );
          return;
        }

        const source = document.getElementById('__rc_source__').textContent || '';
        const transformed = Babel.transform(source, {
          filename: '${filename}',
          presets: [${babelPresets.split(',').map((p) => `'${p}'`).join(', ')}],
        }).code;

        const prelude = \`
          const {
            useState, useEffect, useRef, useMemo, useCallback,
            useReducer, useContext, useLayoutEffect, useId,
            createContext, Fragment, memo, forwardRef, StrictMode,
            Suspense, startTransition
          } = React;
        \`;

        const renderFooter = \`
          const __Target__ =
            typeof App !== 'undefined'
              ? App
              : typeof __DefaultExport__ !== 'undefined'
              ? __DefaultExport__
              : null;
          if (!__Target__) {
            throw new Error('Define a function App() component or export default component.');
          }
          const __root__ = ReactDOM.createRoot(document.getElementById('root'));
          __root__.render(React.createElement(__Target__));
        \`;

        const fn = new Function(prelude + '\n' + transformed + '\n' + renderFooter);
        fn();

        const duration = Math.max(1, Math.round(performance.now() - started));
        window.parent.postMessage(
          { source: 'react-compiler-preview', type: 'compiled', duration },
          '*'
        );
      } catch (err) {
        const message = err && err.message ? err.message : String(err);
        showError('Compile Error', message);
      }
    })();
  </script>
</body>
</html>`;
}
