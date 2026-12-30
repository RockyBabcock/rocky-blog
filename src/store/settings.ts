/**
 * Settings Center State Management
 *
 * Nanostores-based state for reader and general preferences.
 * Preferences persist in localStorage and sync to documentElement through CSS variables,
 * data attributes, and classes. Defaults and keys live in ./settings-constants.
 */

import { isMotionLevel } from '@lib/config/motion';
import type { MotionLevel } from '@lib/config/types';
import { preserveReadingPosition } from '@lib/reading-position';
import { atom } from 'nanostores';
import {
  type FontPreset,
  GENERAL_DEFAULTS,
  purgeLegacyFontCache,
  READER_DEFAULTS,
  REDUCED_MOTION_QUERY,
  resolveStoredFontPreset,
  STORAGE_KEYS,
  WENKAI_STYLESHEET_HREF,
  WENKAI_STYLESHEET_ID,
} from './settings-constants';

export type { FontPreset };

// Reader preferences
export const readerFontPreset = atom<FontPreset>(READER_DEFAULTS.fontPreset);
export const readerFontSize = atom<number>(READER_DEFAULTS.fontSize);
export const readerLineHeight = atom<number>(READER_DEFAULTS.lineHeight);
export const readerMeasure = atom<number | null>(READER_DEFAULTS.measure);
export const readerJustify = atom<boolean>(READER_DEFAULTS.justify);

// General preferences
export const scrollProgressEnabled = atom<boolean>(GENERAL_DEFAULTS.scrollProgress);
/** The visitor's chosen level; islands read the effective level (OS-capped) via useMotionLevel. */
export const motionLevel = atom<MotionLevel>('lively');
export const waveEnabled = atom<boolean>(GENERAL_DEFAULTS.wave);

/**
 * Insert the WenKai stylesheet once when that preset is first selected.
 */
function loadWenkaiFont(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(WENKAI_STYLESHEET_ID)) return;
  const link = document.createElement('link');
  link.id = WENKAI_STYLESHEET_ID;
  link.rel = 'stylesheet';
  link.href = WENKAI_STYLESHEET_HREF;
  document.head.appendChild(link);
}

/**
 * Synchronize reader preferences to documentElement.
 */
function applyReaderPreferences(): void {
  if (typeof document === 'undefined') return;
  preserveReadingPosition(writeReaderStyles);
}

function writeReaderStyles(): void {
  const root = document.documentElement;
  const fontSize = readerFontSize.get();
  root.style.setProperty('--reader-font-size', `${fontSize}px`);
  root.style.setProperty('--reader-line-height', String(readerLineHeight.get()));
  const measure = readerMeasure.get();
  if (measure === null) {
    root.style.removeProperty('--reader-measure');
  } else {
    // Convert ch to px so headings and body text share one absolute content width.
    root.style.setProperty('--reader-measure', `${measure * 0.5 * fontSize}px`);
  }
  root.dataset.fontPreset = readerFontPreset.get();
  root.classList.toggle('reader-justify', readerJustify.get());
}

/**
 * Synchronize general preferences to documentElement classes.
 */
function applyGeneralPreferences(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const level = motionLevel.get();
  root.dataset.motion = level;
  root.classList.toggle('motion-off', level === 'reduced' || window.matchMedia(REDUCED_MOTION_QUERY).matches);
  root.classList.toggle('wave-off', !waveEnabled.get());
}

// Some private browsing contexts throw even when reading window.localStorage.
// Keep the current document's settings usable in those contexts.
function readPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function persist(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The store still owns the in-memory value.
  }
}

function removePersisted(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // The store still owns the in-memory value.
  }
}

// Reader preference setters

export function setFontPreset(preset: FontPreset): void {
  readerFontPreset.set(preset);
  persist(STORAGE_KEYS.fontPreset, preset);
  if (preset === 'wenkai') loadWenkaiFont();
  applyReaderPreferences();
}

export function setFontSize(px: number): void {
  if (!Number.isFinite(px) || px <= 0) return;
  readerFontSize.set(px);
  persist(STORAGE_KEYS.fontSize, String(px));
  applyReaderPreferences();
}

export function setLineHeight(multiple: number): void {
  if (!Number.isFinite(multiple) || multiple <= 0) return;
  readerLineHeight.set(multiple);
  persist(STORAGE_KEYS.lineHeight, String(multiple));
  applyReaderPreferences();
}

export function setMeasure(ch: number | null): void {
  if (ch === null) {
    readerMeasure.set(null);
    removePersisted(STORAGE_KEYS.measure);
    applyReaderPreferences();
    return;
  }
  if (!Number.isFinite(ch) || ch <= 0) return;
  readerMeasure.set(ch);
  persist(STORAGE_KEYS.measure, String(ch));
  applyReaderPreferences();
}

export function setJustify(enabled: boolean): void {
  readerJustify.set(enabled);
  persist(STORAGE_KEYS.justify, String(enabled));
  applyReaderPreferences();
}

/**
 * Restore reader defaults without changing general preferences.
 */
export function resetReaderPreferences(): void {
  setFontPreset(READER_DEFAULTS.fontPreset);
  setFontSize(READER_DEFAULTS.fontSize);
  setLineHeight(READER_DEFAULTS.lineHeight);
  setMeasure(READER_DEFAULTS.measure);
  setJustify(READER_DEFAULTS.justify);
}

// General preference setters

export function setScrollProgressEnabled(enabled: boolean): void {
  scrollProgressEnabled.set(enabled);
  persist(STORAGE_KEYS.scrollProgress, String(enabled));
}

export function setMotionLevel(level: MotionLevel): void {
  motionLevel.set(level);
  persist(STORAGE_KEYS.motionLevel, level);
  removePersisted(STORAGE_KEYS.legacyMasterMotion);
  applyGeneralPreferences();
}

export function setWaveEnabled(enabled: boolean): void {
  waveEnabled.set(enabled);
  persist(STORAGE_KEYS.wave, String(enabled));
  applyGeneralPreferences();
}

// Initialization

function readPositiveNumber(key: string, fallback: number): number {
  const stored = Number.parseFloat(readPreference(key) ?? '');
  return Number.isFinite(stored) && stored > 0 ? stored : fallback;
}

function readOptionalPositiveNumber(key: string): number | null {
  const stored = Number.parseFloat(readPreference(key) ?? '');
  return Number.isFinite(stored) && stored > 0 ? stored : null;
}

function readBoolean(key: string, fallback: boolean): boolean {
  const stored = readPreference(key);
  return stored === null ? fallback : stored === 'true';
}

/** Mirrors BootScripts; without a stored choice, keep the site default it already resolved. */
function readStoredMotionLevel(): MotionLevel {
  const stored = readPreference(STORAGE_KEYS.motionLevel);
  if (isMotionLevel(stored)) return stored;
  if (readPreference(STORAGE_KEYS.legacyMasterMotion) === 'true') return 'reduced';
  const resolved = document.documentElement.dataset.motion;
  return isMotionLevel(resolved) ? resolved : 'lively';
}

/**
 * Initialize settings state from localStorage. Client-side only.
 */
export function initSettings(): void {
  if (typeof window === 'undefined') return;

  try {
    purgeLegacyFontCache(localStorage);
  } catch {
    // Ignore restricted localStorage access
  }

  const { preset, migrated } = resolveStoredFontPreset(readPreference(STORAGE_KEYS.fontPreset));
  readerFontPreset.set(preset);
  if (migrated) persist(STORAGE_KEYS.fontPreset, preset);
  if (preset === 'wenkai') loadWenkaiFont();
  readerFontSize.set(readPositiveNumber(STORAGE_KEYS.fontSize, READER_DEFAULTS.fontSize));
  readerLineHeight.set(readPositiveNumber(STORAGE_KEYS.lineHeight, READER_DEFAULTS.lineHeight));
  readerMeasure.set(readOptionalPositiveNumber(STORAGE_KEYS.measure));
  readerJustify.set(readBoolean(STORAGE_KEYS.justify, READER_DEFAULTS.justify));

  scrollProgressEnabled.set(readBoolean(STORAGE_KEYS.scrollProgress, GENERAL_DEFAULTS.scrollProgress));
  motionLevel.set(readStoredMotionLevel());
  waveEnabled.set(readBoolean(STORAGE_KEYS.wave, GENERAL_DEFAULTS.wave));

  writeReaderStyles();
  applyGeneralPreferences();
}
