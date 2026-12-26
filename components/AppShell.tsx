'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { BookOpen, Code2, Home, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import type { CompilerMode, PlaygroundTemplate } from '@/lib/templates';
import { playFeedback, toggleFeedbackAll, useFeedbackSettings } from '@/lib/feedback';
import LandingView from './LandingView';
import type { IncomingWorkspace } from './CompilerView';
import DocsView from './DocsView';
import PWAInstallButton from './PWAInstallButton';
import PWARegister from './PWARegister';
import OfflineIndicator from './OfflineIndicator';
import ScrollProgressBar from './ScrollProgressBar';

const CompilerView = dynamic(() => import('./CompilerView'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 min-h-[calc(100dvh-56px)] flex items-center justify-center text-sm text-[var(--text-secondary)]">
      Loading playground...
    </div>
  ),
});

type AppRoute = 'home' | 'compiler' | 'docs';

const NAV_ITEMS: { id: AppRoute; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'compiler', label: 'Compiler', icon: Code2 },
  { id: 'docs', label: 'Docs', icon: BookOpen },
];

export default function AppShell() {
  const [activeRoute, setActiveRoute] = useState<AppRoute>('home');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [compilerSessionKey, setCompilerSessionKey] = useState(0);
  const [incomingWorkspace, setIncomingWorkspace] = useState<IncomingWorkspace | null>(null);
  const { soundEnabled, hapticsEnabled } = useFeedbackSettings();
  const feedbackActive = soundEnabled || hapticsEnabled;

  // Sync persisted theme preference & shared URL hash asynchronously
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem('react-compiler-theme');
        if (saved === 'light') {
          setIsDarkMode(false);
          document.documentElement.classList.remove('dark');
        } else {
          setIsDarkMode(true);
          document.documentElement.classList.add('dark');
        }
      } catch {
        document.documentElement.classList.add('dark');
      }

      if (window.location.hash.includes('code=')) {
        setActiveRoute('compiler');
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      playFeedback(next ? 'toggleOff' : 'toggleOn');
      document.documentElement.classList.toggle('dark', next);
      try {
        window.localStorage.setItem('react-compiler-theme', next ? 'dark' : 'light');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const navigate = (route: AppRoute) => {
    if (route !== activeRoute) {
      playFeedback('select');
    } else {
      playFeedback('tap');
    }
    setActiveRoute(route);
    if (route !== 'compiler') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleEnterCompiler = (template?: PlaygroundTemplate) => {
    playFeedback('success');
    if (template) {
      setIncomingWorkspace({
        templateId: template.id,
        mode: template.mode,
        files: { ...template.files },
        activeFile: Object.keys(template.files)[0],
        label: `Loaded "${template.name}"`,
      });
      setCompilerSessionKey((k) => k + 1);
    }
    setActiveRoute('compiler');
  };

  const handleTryExample = (filename: string, content: string) => {
    const nextMode: CompilerMode = filename.endsWith('.jsx') ? 'jsx' : 'tsx';
    setIncomingWorkspace({
      mode: nextMode,
      files: { [filename]: content },
      activeFile: filename,
      mergeWithExisting: true,
      label: `Loaded ${filename} example`,
    });
    setCompilerSessionKey((k) => k + 1);
    setActiveRoute('compiler');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
        <PWARegister />
        <OfflineIndicator />
        {activeRoute !== 'compiler' && <ScrollProgressBar />}

        {/* Top Navigation Bar (iOS Translucent Frosted Glass, 3-Zone Contract) */}
        <header
          className={`sticky top-0 z-40 h-14 pt-safe px-4 sm:px-6 flex items-center justify-between gap-6 transition-all duration-200 ${
            scrolled || activeRoute === 'compiler'
              ? 'ios-glass ios-hairline-b'
              : 'bg-transparent ios-hairline-b border-transparent'
          }`}
        >
          {/* Zone 1: Brand Wordmark + Uploaded Logo Mark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.97] transition-transform"
          >
            <img
              src="/icons/pwa-192x192.png"
              alt="React Compiler"
              className="w-8 h-8 rounded-xl border border-[var(--border-hairline)] object-cover bg-[#22150C] shrink-0"
            />
            <span className="text-[16px] font-bold tracking-tight text-[var(--text-primary)]">
              React Compiler
            </span>
          </button>

          {/* Zone 2: Primary Navigation (Desktop & Tablet) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`relative px-4 py-2 text-sm font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-indicator"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-x-3 -bottom-[1px] h-[2px] rounded-full bg-[var(--accent-primary)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Feedback Toggle, Theme Switch & PWA Install Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleFeedbackAll()}
              aria-label={
                feedbackActive ? 'Mute haptics and sound effects' : 'Enable haptics and sound effects'
              }
              aria-pressed={feedbackActive}
              title={feedbackActive ? 'Sound & haptics on' : 'Sound & haptics muted'}
              className={`w-10 h-10 rounded-xl flex items-center justify-center border hover:brightness-110 active:scale-95 transition-all cursor-pointer shrink-0 ${
                feedbackActive
                  ? 'bg-[var(--bg-subtle)] text-[var(--accent-primary)] border-[var(--border-hairline)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-hairline)]'
              }`}
            >
              {feedbackActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDarkMode ? 'Light cream mode' : 'Dark obsidian mode'}
              className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-hairline)] hover:brightness-110 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-[#F0C68A]" />
              ) : (
                <Moon className="w-4 h-4 text-[#6C513A]" />
              )}
            </button>
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 min-h-0 flex flex-col">
          <AnimatePresence mode="wait">
            {activeRoute === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex-1"
              >
                <LandingView
                  onEnterCompiler={handleEnterCompiler}
                  onOpenDocs={() => navigate('docs')}
                />
              </motion.div>
            )}

            {activeRoute === 'compiler' && (
              <motion.div
                key="compiler"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex-1 min-h-0"
              >
                <CompilerView
                  key={compilerSessionKey}
                  isDarkMode={isDarkMode}
                  incomingWorkspace={incomingWorkspace}
                />
              </motion.div>
            )}

            {activeRoute === 'docs' && (
              <motion.div
                key="docs"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex-1"
              >
                <DocsView
                  isDarkMode={isDarkMode}
                  onTryExample={handleTryExample}
                  onOpenCompiler={() => navigate('compiler')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Mobile iOS Translucent Bottom Tab Bar */}
        <nav
          aria-label="Mobile tab navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 ios-glass ios-hairline-t pb-safe"
        >
          <div className="grid grid-cols-3 h-[64px] px-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-2xl transition-all active:scale-95 cursor-pointer select-none ${
                    active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-tab-bg"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      className="absolute inset-x-3 inset-y-1.5 rounded-2xl bg-[var(--accent-soft)] -z-10"
                    />
                  )}
                  <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2.2 : 1.8} />
                  <span className="text-[11px] font-medium leading-none">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </MotionConfig>
  );
}
