'use client';

import { useSyncExternalStore } from 'react';

export type FeedbackKind = 'tap' | 'select' | 'toggleOn' | 'toggleOff' | 'success' | 'error';

interface FeedbackState {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

const STORAGE_KEY = 'react-compiler-feedback-v1';

let state: FeedbackState = {
  soundEnabled: true,
  hapticsEnabled: true,
};
let hydrated = false;
const listeners = new Set<() => void>();
let audioCtx: AudioContext | null = null;

function ensureHydrated() {
  if (hydrated || typeof window === 'undefined') return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FeedbackState>;
      state = {
        soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
        hapticsEnabled: typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : true,
      };
    }
  } catch {
    // Keep defaults if localStorage is unavailable
  }
}

function persistAndEmit() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  ensureHydrated();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): FeedbackState {
  ensureHydrated();
  return state;
}

const SERVER_SNAPSHOT: FeedbackState = {
  soundEnabled: true,
  hapticsEnabled: true,
};

function getServerSnapshot(): FeedbackState {
  return SERVER_SNAPSHOT;
}

export function useFeedbackSettings() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function toggleFeedbackAll(): boolean {
  ensureHydrated();
  const next = !(state.soundEnabled || state.hapticsEnabled);
  state = { soundEnabled: next, hapticsEnabled: next };
  persistAndEmit();
  if (next) {
    playFeedback('toggleOn');
  }
  return next;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

function triggerVibration(pattern: number | number[]) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore vibration permission/platform rejections
  }
}

function playTone(
  ctx: AudioContext,
  opts: {
    startFreq: number;
    endFreq: number;
    duration: number;
    gainPeak: number;
    type?: OscillatorType;
    delay?: number;
  }
) {
  const { startFreq, endFreq, duration, gainPeak, type = 'sine', delay = 0 } = opts;
  const now = ctx.currentTime + delay;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2200, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.01);
}

/**
 * Plays a subtle iOS-inspired haptic vibration and/or synthesized Web Audio cue.
 * Must be called from a user gesture so browser autoplay policies allow audio.
 */
export function playFeedback(kind: FeedbackKind = 'tap'): void {
  if (typeof window === 'undefined') return;
  ensureHydrated();

  if (state.hapticsEnabled) {
    switch (kind) {
      case 'tap':
        triggerVibration(8);
        break;
      case 'select':
        triggerVibration(6);
        break;
      case 'toggleOn':
        triggerVibration(12);
        break;
      case 'toggleOff':
        triggerVibration(9);
        break;
      case 'success':
        triggerVibration([10, 35, 14]);
        break;
      case 'error':
        triggerVibration([24, 35, 24]);
        break;
    }
  }

  if (!state.soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    switch (kind) {
      case 'tap':
        // Soft tactile glass click
        playTone(ctx, { startFreq: 460, endFreq: 210, duration: 0.032, gainPeak: 0.045, type: 'triangle' });
        break;
      case 'select':
        // Crisp iOS segmented/tab detent
        playTone(ctx, { startFreq: 680, endFreq: 390, duration: 0.024, gainPeak: 0.035, type: 'sine' });
        break;
      case 'toggleOn':
        playTone(ctx, { startFreq: 440, endFreq: 660, duration: 0.048, gainPeak: 0.04, type: 'sine' });
        break;
      case 'toggleOff':
        playTone(ctx, { startFreq: 520, endFreq: 330, duration: 0.046, gainPeak: 0.036, type: 'sine' });
        break;
      case 'success':
        // Warm subtle two-note confirmation
        playTone(ctx, { startFreq: 587, endFreq: 587, duration: 0.075, gainPeak: 0.038, type: 'sine' });
        playTone(ctx, {
          startFreq: 880,
          endFreq: 880,
          duration: 0.11,
          gainPeak: 0.034,
          type: 'sine',
          delay: 0.055,
        });
        break;
      case 'error':
        // Muted low double-thud
        playTone(ctx, { startFreq: 220, endFreq: 165, duration: 0.07, gainPeak: 0.042, type: 'triangle' });
        playTone(ctx, {
          startFreq: 180,
          endFreq: 135,
          duration: 0.085,
          gainPeak: 0.038,
          type: 'triangle',
          delay: 0.085,
        });
        break;
    }
  } catch {
    // Ignore audio synthesis issues
  }
}
