'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { playFeedback } from '@/lib/feedback';

interface PWAInstallButtonProps {
  compact?: boolean;
  variant?: 'subtle' | 'primary';
}

export default function PWAInstallButton({
  compact = false,
  variant = 'subtle',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = () => {
    if (isInstallable) {
      playFeedback('success');
      void install();
    } else {
      playFeedback('tap');
      setShowGuide(true);
    }
  };

  const buttonClasses =
    variant === 'primary'
      ? 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-fg)] font-semibold shadow-sm'
      : 'bg-[var(--bg-subtle)] hover:brightness-110 text-[var(--text-primary)] border border-[var(--border-hairline)]';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={isInstallable ? 'Install App' : isIOS ? 'Install on iOS' : 'Install React Compiler'}
        className={`inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-150 active:scale-[0.96] cursor-pointer select-none whitespace-nowrap shrink-0 min-h-[40px] ${
          compact ? 'px-3 text-xs font-medium' : 'px-4 py-2 text-sm font-medium'
        } ${buttonClasses}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{isIOS ? 'Install' : 'Install App'}</span>
      </button>

      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setShowGuide(false)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="pwa-install-title"
              initial={{ y: 40, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 36, opacity: 0, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] shadow-2xl p-6 pb-safe"
            >
              <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto mb-5 sm:hidden" />

              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <img
                    src="/icons/apple-touch-icon.png"
                    alt="React Compiler Icon"
                    className="w-12 h-12 rounded-2xl border border-[var(--border-hairline)] shrink-0 object-cover"
                  />
                  <div>
                    <h3
                      id="pwa-install-title"
                      className="text-base font-semibold text-[var(--text-primary)]"
                    >
                      Add to Home Screen
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Run React Compiler full-screen like a native app
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playFeedback('tap');
                    setShowGuide(false);
                  }}
                  aria-label="Close"
                  className="w-10 h-10 -mr-1 -mt-1 rounded-full flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm text-[var(--text-secondary)] mb-6">
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--bg-subtle)]/60">
                  <Share className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                  <p>
                    <strong className="text-[var(--text-primary)]">1. Open browser menu:</strong>{' '}
                    {isIOS
                      ? 'Tap the Share button in the Safari toolbar.'
                      : 'Tap the Install icon in the address bar or open browser menu.'}
                  </p>
                </div>
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[var(--bg-subtle)]/60">
                  <PlusSquare className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                  <p>
                    <strong className="text-[var(--text-primary)]">2. Confirm install:</strong>{' '}
                    {isIOS
                      ? 'Scroll down and tap Add to Home Screen, then tap Add.'
                      : 'Select Install app or Add to Home Screen to launch standalone.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playFeedback('tap');
                  setShowGuide(false);
                }}
                className="w-full min-h-[44px] rounded-2xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-fg)] font-semibold text-sm transition-all active:scale-[0.98] cursor-pointer"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
