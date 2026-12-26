<div align="center">

<a href="https://rc.codeghost.site">
  <img src="public/assets/aistudio/1798311310490_d1869302.jpg" alt="React Compiler — The Ghost-Fast Playground to Build, Compile & Preview React Apps Instantly" width="100%" />
</a>

<br />

# React Compiler

**Ghost-fast in-browser React, TypeScript & Tailwind CSS playground — crafted as an installable iOS-inspired Progressive Web App by [Code Ghost](https://codeghost.site) (Digital Ghost).**

[![Live App](https://img.shields.io/badge/Live_Demo-rc.codeghost.site-E8BA7D?style=for-the-badge&logo=vercel&logoColor=140D08)](https://rc.codeghost.site)
[![Website](https://img.shields.io/badge/Brand-codeghost.site-281B12?style=for-the-badge&labelColor=140D08&color=D49A55)](https://codeghost.site)
[![License: MIT](https://img.shields.io/badge/License-MIT-F0C68A?style=for-the-badge&labelColor=140D08)](LICENSE)

![Next.js 15](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js)
![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=000000)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwind-css&logoColor=white)
![PWA Ready](https://img.shields.io/badge/PWA-Installable-E8BA7D?style=flat-square)

[Live Demo](https://rc.codeghost.site) · [Report Bug](../../issues/new?template=bug_report.yml) · [Request Feature](../../issues/new?template=feature_request.yml) · [Contributing](CONTRIBUTING.md)

</div>

---

## Overview

**React Compiler** is a zero-configuration, client-side React playground designed around Apple Human Interface Guidelines—translucent frosted-glass navigation, safe-area-aware bottom tabs, tactile spring animations, and subtle synthesized haptic/audio interaction cues. Everything compiles directly in the browser with no backend server required.

- **Production URL:** [`https://rc.codeghost.site`](https://rc.codeghost.site)
- **Studio / Parent Brand:** **Code Ghost** / **Digital Ghost** ([`https://codeghost.site`](https://codeghost.site))

---

## Key Features

- **In-Browser Babel Transpiler** — Live compilation for both **TypeScript (`.tsx`)** and **JavaScript (`.jsx`)** with automatic normalization for standard `import` / `export default` syntax.
- **Built-in Tailwind CSS & Custom CSS** — Toggle Tailwind CSS on or off on demand alongside a live-injected `styles.css` tab and reusable component files.
- **Multi-File Workspace** — Preloaded starter templates (**Interactive Counter**, **Quick Tasks**, **Creator Profile**, **Build Metrics**), plus create and delete custom `.tsx`, `.jsx`, or `.css` files.
- **Adaptive Layout** — Resizable drag-to-split pane on desktop and tablet (`double-click` divider to reset 50/50), and a native iOS segmented control (`Editor | Preview | Console`) on mobile.
- **Interactive Console & JS REPL** — Captures `console.log`, `console.info`, `console.warn`, `console.error`, runtime exceptions, and Babel compile errors with tabular timestamps, severity filters, copy/clear controls, and a live JS expression evaluator.
- **Responsive Device Preview** — Instantly switch preview widths between Desktop (`100%`), Tablet (`768px`), and Mobile (`375px`), plus **X-Ray** render outline mode.
- **Local Snippet Storage & URL Sharing** — Save named snapshots to `localStorage`, update, rename, filter, delete, or reload them anytime, and generate UTF-8 safe Base64URL `#code=` shareable links with native device share sheet support.
- **Optional Browser CDN Packages** — One-click toggles for `canvas-confetti`, `dayjs`, and `lodash`.
- **Searchable Documentation** — Quick-reference guide with category filters, sticky table of contents, and **Try in Compiler** buttons that load examples straight into the playground.
- **Haptic & Audio Micro-Feedback** — Subtle Vibration API haptics and Web Audio API synthesized clicks/chimes on navigation, tabs, toggles, and actions—with a persistent mute button in the top bar.
- **Installable Offline-First PWA** — Full `manifest.json`, iOS Safari `apple-touch-icon` and status bar meta tags, safe-area inset support (`viewport-fit=cover`), offline indicator, and service worker app-shell/runtime caching.
- **Dual Theme Support** — Obsidian & Warm Amber dark mode by default, paired with a smooth Light Cream appearance toggle.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, `output: 'standalone'`) |
| UI Runtime | React 19, TypeScript 5.9 |
| Styling | Tailwind CSS v4 (`@custom-variant dark`), CSS custom properties |
| Motion | `motion` (`motion/react` with `prefers-reduced-motion` support) |
| Icons | `lucide-react` |
| In-Browser Compiler | React 18 UMD, ReactDOM 18 UMD, `@babel/standalone`, Tailwind Play CDN (cached via Service Worker) |
| PWA | Web App Manifest (`public/manifest.json`), Custom Service Worker (`public/sw.js`), `usePWAInstall` |
| Persistence | `localStorage` + UTF-8 Base64URL `#code=` URL hashes |

---

## Quick Start (Fork & Clone)

### Prerequisites

- **Node.js** `20.x` or later
- **npm** (or `pnpm` / `bun`)
- **Git**

### Local Development

1. **Fork** this repository on GitHub (optional if you want to customize and deploy your own version).
2. **Clone** your fork (or this repo):

```bash
git clone https://github.com/<your-username>/react-compiler.git
cd react-compiler
```

3. **Install dependencies:**

```bash
npm install
```

4. **Start the development server:**

```bash
npm run dev
```

Open [`http://localhost:3000`](http://localhost:3000) in your browser.

> **No API keys required!** The in-browser React Compiler playground runs 100% client-side with zero mandatory environment variables. If you extend the project with server-side features later, copy `.env.example` to `.env.local` and configure values there.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the local Next.js development server on port `3000` |
| `npm run build` | Builds the production bundle and runs TypeScript type checking |
| `npm run start` | Runs the compiled production server |
| `npm run lint` | Runs ESLint across the entire repository |
| `npm run clean` | Clears Next.js build cache |

---

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push your fork or clone to GitHub.
2. Open [Vercel](https://vercel.com/new) and import your repository.
3. Keep the default **Next.js** framework preset:
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next` (auto-detected)
   - **Install Command:** `npm install`
4. Click **Deploy**.
5. *(Optional Custom Domain)* Under **Project Settings → Domains**, add **`rc.codeghost.site`** (and configure your DNS `CNAME` record pointing to `cname.vercel-dns.com`).

> `vercel.json` is preconfigured with proper `Service-Worker-Allowed` and `Cache-Control` headers so `/sw.js` updates cleanly while static icons and brand media cache efficiently.

---

## Installing as a PWA

- **iPhone / iPad (Safari):** Open [`https://rc.codeghost.site`](https://rc.codeghost.site) → tap **Share** → **Add to Home Screen**.
- **Android (Chrome / Edge):** Tap **Install App** in the top bar or browser menu.
- **Desktop (Chrome / Edge / Brave):** Click the install icon inside the address bar or use the in-app **Install App** button.

---

## Keyboard Shortcuts & Tips

| Shortcut / Action | Behavior |
| --- | --- |
| `Cmd / Ctrl + Enter` | Compile and refresh live preview immediately |
| `Cmd / Ctrl + S` | Compile and refresh live preview immediately |
| `Tab` | Insert 2 spaces inside the code editor |
| Double-click split divider | Reset editor/preview panes to `50% / 50%` |
| Top bar speaker button | Mute or enable haptic vibration & synthesized audio cues |
| Top bar sun/moon button | Switch between Dark Obsidian and Light Cream themes |
| `#code=<payload>` URL hash | Automatically opens directly into the Compiler with the shared snippet loaded |

---

## Project Structure

```text
react-compiler/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml          # Structured bug report form
│   │   └── feature_request.yml     # Structured feature request form
│   ├── workflows/
│   │   └── ci.yml                  # GitHub Actions lint & build CI
│   └── pull_request_template.md    # PR checklist
├── app/
│   ├── globals.css                 # Tailwind v4 tokens, iOS frosted glass, safe-area helpers
│   ├── layout.tsx                  # SEO, OpenGraph, Twitter, JSON-LD & iOS PWA meta tags
│   └── page.tsx                    # Root page mounting AppShell
├── components/
│   ├── AppShell.tsx                # 3-zone frosted header, mobile tab bar, route transitions
│   ├── CodeEditor.tsx              # Syntax-highlighted editor with synchronized line gutter
│   ├── CompilerView.tsx            # Split/segmented playground, toolbar, preview & actions
│   ├── ConsolePanel.tsx            # Filterable console output & live JS REPL evaluator
│   ├── DocsView.tsx                # Searchable docs with category filters & Try in Compiler
│   ├── LandingView.tsx             # Hero banner, CTAs, capabilities & starter template launcher
│   ├── OfflineIndicator.tsx        # Non-intrusive offline connectivity toast
│   ├── PWAInstallButton.tsx        # Native install button + iOS Add-to-Home-Screen sheet
│   ├── PWARegister.tsx             # Safe client-side Service Worker registration
│   ├── ScrollProgressBar.tsx       # Thin amber scroll progress indicator
│   └── SnippetsSheet.tsx           # Local snippet manager & Base64URL share link sheet
├── hooks/
│   ├── use-mobile.ts               # Responsive breakpoint hook (useSyncExternalStore)
│   └── usePWAInstall.ts            # beforeinstallprompt & standalone detection hook
├── lib/
│   ├── compiler.ts                 # Sandboxed Babel/TypeScript/React iframe compiler
│   ├── docs.ts                     # Quick-reference documentation entries & live examples
│   ├── feedback.ts                 # Vibration API haptics & Web Audio sound synthesizer
│   ├── snippets.ts                 # localStorage CRUD & UTF-8 Base64URL share encoder/decoder
│   ├── syntaxHighlight.ts          # Safe token-based TSX/JSX/CSS syntax highlighter
│   ├── templates.ts                # Starter templates & optional CDN packages catalog
│   └── utils.ts                    # Shared class-name utilities
├── public/
│   ├── assets/aistudio/            # Brand hero banner & logo photography
│   ├── icons/                      # Generated PNG icons (180, 192, 512, maskable, favicon)
│   ├── apple-touch-icon.png        # iOS Safari home screen icon (180×180 PNG)
│   ├── favicon.ico                 # Multi-size favicon (16/32/48)
│   ├── manifest.json               # Web App Manifest (standalone, obsidian/amber theme)
│   └── sw.js                       # Offline app-shell & CDN runtime caching service worker
├── .env.example                    # Environment variable template
├── CONTRIBUTING.md                 # Contribution guidelines & commit conventions
├── LICENSE                         # MIT License (Code Ghost / Digital Ghost)
├── metadata.json                   # App metadata descriptor
├── next.config.ts                  # Next.js 15 configuration
├── package.json                    # Dependencies & npm scripts
├── postcss.config.mjs              # PostCSS Tailwind v4 plugin config
├── tsconfig.json                   # TypeScript strict configuration
└── vercel.json                     # Vercel security & PWA caching headers
```

---

## Contributing

Contributions, forks, custom starter templates, and bug reports are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

### Suggested Conventional Commits

```text
feat: add new shader starter template to playground
fix: preserve active file tab when renaming custom css file
docs: expand service worker offline caching notes
chore: update vercel cache headers for static icons
```

---

## Roadmap

- [ ] Additional starter templates (forms, state reducers, canvas demos)
- [ ] Export workspace as a downloadable `.zip` Vite project
- [ ] Optional GitHub Gist import/export
- [ ] Code formatting shortcut (Prettier standalone)
- [ ] Command palette (`Cmd/Ctrl + K`)

---

## Security & Privacy

- All user code executes inside a sandboxed `<iframe sandbox="allow-scripts">` isolated from the parent app origin.
- Saved snippets and preferences live strictly in your browser's `localStorage`.
- Shareable URLs store encoded project state directly in the URL hash fragment (`#code=...`), which is never sent to a backend server.
- No telemetry, tracking pixels, or external databases are used.

---

## License

Licensed under the [MIT License](LICENSE) — © 2026 **Code Ghost** / **Digital Ghost** ([codeghost.site](https://codeghost.site)).

<br />

<div align="center">

<a href="https://codeghost.site">
  <img src="public/assets/aistudio/1798311305527_16d8653a.jpg" alt="React Compiler by Code Ghost Logo" width="240" />
</a>

**Built by [Code Ghost](https://codeghost.site) · Digital Ghost**

[codeghost.site](https://codeghost.site) · [rc.codeghost.site](https://rc.codeghost.site) · `codeghostdev@gmail.com`

</div>
