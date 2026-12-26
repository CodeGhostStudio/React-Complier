'use client';

import { useSyncExternalStore } from 'react';
import { WifiOff } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

function subscribe(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function getSnapshot() {
  return navigator.onLine;
}

function getServerSnapshot() {
  return true;
}

export default function OfflineIndicator() {
  const isOnline = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="status"
          className="fixed bottom-24 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-2xl bg-[var(--bg-elevated)] border border-amber-500/40 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] shadow-xl"
        >
          <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Offline mode — using cached app shell</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
