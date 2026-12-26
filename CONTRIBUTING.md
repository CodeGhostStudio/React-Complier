# Contributing to React Compiler

Thanks for your interest in contributing to **React Compiler** by **Code Ghost (Digital Ghost)**!

## Getting Started

1. Fork the repository and create a new branch from `main`:

```bash
git checkout -b feat/your-feature-name
```

2. Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

3. Make your changes following the existing project conventions:
   - Keep TypeScript strictly typed (`strict: true`).
   - Use Tailwind CSS v4 utility classes and the semantic CSS variables defined in `app/globals.css`.
   - Use icons from `lucide-react` rather than custom inline SVGs.
   - Respect iOS safe-area insets (`pt-safe`, `pb-safe`) and maintain minimum `44×44px` touch targets on mobile.
   - Keep `prefers-reduced-motion` support intact for new animations.
   - Trigger subtle cues via `lib/feedback.ts` (`playFeedback`) for new interactive controls when appropriate.

## Verify Before Opening a PR

Run both checks and confirm zero errors:

```bash
npm run lint
npm run build
```

## Commit Message Format

Use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — new feature or template
- `fix:` — bug fix
- `docs:` — documentation updates
- `style:` — visual or CSS adjustments with no logic change
- `refactor:` — code restructuring without behavior change
- `chore:` — tooling, CI, or config updates

## Pull Requests

- Keep PRs focused and concise.
- Include screenshots or short screen recordings for UI changes (desktop and mobile).
- Note whether you tested the change with dark and light appearance modes.

Questions? Reach out via GitHub Issues or at `codeghostdev@gmail.com`.
