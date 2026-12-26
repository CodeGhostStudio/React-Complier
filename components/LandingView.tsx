'use client';

import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Layers,
  Smartphone,
  Terminal,
  Zap,
} from 'lucide-react';
import { TEMPLATES, type PlaygroundTemplate } from '@/lib/templates';
import { playFeedback } from '@/lib/feedback';
import PWAInstallButton from './PWAInstallButton';

interface LandingViewProps {
  onEnterCompiler: (template?: PlaygroundTemplate) => void;
  onOpenDocs: () => void;
}

const FEATURES = [
  {
    icon: Zap,
    title: 'Live Babel Transpiler',
    description:
      'Compile TypeScript and JSX right inside the browser with instant auto-run, manual Cmd/Ctrl + Enter builds, and automatic React import handling.',
  },
  {
    icon: Layers,
    title: 'Tailwind CSS & Multi-File',
    description:
      'Toggle Tailwind CSS utility classes on demand alongside custom styles.css and reusable component tabs in a single local workspace.',
  },
  {
    icon: Terminal,
    title: 'Interactive Console & Preview',
    description:
      'Capture logs, warnings, and compile errors with timestamps. Switch preview widths across desktop, tablet, and mobile or evaluate expressions directly.',
  },
];

export default function LandingView({ onEnterCompiler, onOpenDocs }: LandingViewProps) {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-28 md:pb-16">
      {/* Primary Hero Showcase with Uploaded Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full"
      >
        <div className="relative rounded-[24px] sm:rounded-[32px] overflow-hidden border border-[var(--border-hairline)] bg-[#140D08] shadow-[0_28px_80px_-28px_rgba(212,154,85,0.28)]">
          <img
            src="/assets/aistudio/1798311310490_d1869302.jpg"
            alt="React Compiler — The Ghost-Fast Playground to Build, Compile & Preview React Apps Instantly"
            referrerPolicy="no-referrer"
            className="w-full aspect-[16/9] object-cover object-center block select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#140D08]/75 to-transparent"
          />
        </div>

        {/* Clean Primary Action Bar directly below the banner artwork */}
        <div className="mt-6 sm:mt-8 flex flex-col md:flex-row md:items-center md:justify-between gap-5 pb-8 ios-hairline-b">
          <div className="max-w-xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] [text-wrap:balance]">
              Build, compile, and preview React apps directly in your browser.
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
              Live Babel transpiler · TypeScript &amp; JSX · Tailwind CSS · Built-in console
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onEnterCompiler()}
              className="group btn-shimmer inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 rounded-2xl bg-gradient-to-b from-[#F3CFA0] to-[#D49A55] text-[#180F08] font-semibold text-sm sm:text-[15px] shadow-[0_10px_30px_-10px_rgba(232,186,125,0.55)] transition-all duration-150 hover:brightness-105 active:scale-[0.96] cursor-pointer select-none whitespace-nowrap"
            >
              <span>Enter React Compiler</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => {
                playFeedback('tap');
                onOpenDocs();
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-2xl bg-[var(--bg-elevated)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-hairline)] font-medium text-sm sm:text-[15px] transition-all duration-150 active:scale-[0.96] cursor-pointer select-none whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Documentation</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Capabilities Grid */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mt-10 sm:mt-12"
      >
        <div className="mb-6">
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            Engineered for instant iteration
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Zero build steps, zero server round-trips, responsive across every screen size.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="ios-card rounded-3xl p-6 transition-colors duration-150"
              >
                <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[var(--accent-primary)]" />
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* Starter Templates Quick Launch */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mt-12 sm:mt-14"
      >
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              Start from a template
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Jump straight into a preloaded multi-file project inside the playground.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onEnterCompiler()}
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open playground</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onEnterCompiler(tpl)}
              className="group ios-card rounded-3xl p-5 text-left transition-all duration-150 hover:border-[var(--border-strong)] active:scale-[0.98] cursor-pointer flex flex-col justify-between min-h-[132px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Code2 className="w-4 h-4 text-[var(--accent-primary)]" />
                  <span className="text-[11px] font-mono-ios text-[var(--text-muted)] uppercase">
                    {tpl.mode}
                  </span>
                </div>
                <h3 className="text-[15px] font-semibold text-[var(--text-primary)] mb-1">
                  {tpl.name}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {tpl.subtitle}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)]">
                <span>Launch</span>
                <ArrowRight className="w-3 h-3 transition-transform duration-150 group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </motion.section>

      {/* Install PWA Strip featuring Uploaded Logo */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="mt-12 sm:mt-14 ios-card rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
      >
        <div className="flex items-center gap-4">
          <img
            src="/assets/aistudio/1798311305527_16d8653a.jpg"
            alt="React Compiler Logo"
            referrerPolicy="no-referrer"
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-[var(--border-hairline)] shrink-0 bg-[#22150C]"
          />
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
              Install React Compiler on your device
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-md">
              Launch full-screen with iOS safe-area support, offline app-shell caching, and local workspace persistence.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <PWAInstallButton variant="primary" />
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <Smartphone className="w-4 h-4" />
            <span>iOS &amp; Desktop PWA</span>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
