/**
 * Unified Modal State Management
 *
 * Consolidates all modal/drawer/dialog state into a single store.
 * This replaces the scattered state in ui.ts for better state coordination.
 *
 * Features:
 * - Single active modal at a time (prevents stacking conflicts)
 * - Automatic body scroll lock
 * - Computed helpers for convenience
 * - Type-safe modal data
 */

import type { LightboxOrigin } from '@lib/lightbox-flip';
import type { SearchPosition } from '@lib/search-position';
import { atom, computed } from 'nanostores';

/**
 * Code fullscreen data
 */
export interface CodeBlockData {
  code: string;
  codeHTML: string;
  language: string;
  preClassName: string;
  preStyle: string;
  codeClassName: string;
}

/**
 * Unified diagram fullscreen data (mermaid + infographic)
 */
export interface DiagramFullscreenData {
  diagramType: 'mermaid' | 'infographic';
  svg: string;
  source: string;
}

/**
 * Image lightbox data
 */
export interface ImageLightboxData {
  src: string;
  alt: string;
  /** `origin` is the on-page geometry captured at open time, used to zoom in and back out. */
  images: {
    src: string;
    alt: string;
    origin?: LightboxOrigin;
    plate?: { thumb: string; title: string; url?: string; photographer: string; source: string };
  }[];
  currentIndex: number;
}

export type ModalType =
  | 'drawer'
  | 'reading'
  | 'search'
  | 'command'
  | 'codeFullscreen'
  | 'diagramFullscreen'
  | 'imageLightbox'
  | 'settings'
  | null;

interface SearchRequest {
  quick?: boolean;
  query: string;
  position?: SearchPosition;
}

export interface ModalState {
  type: ModalType;
  data?: CodeBlockData | DiagramFullscreenData | ImageLightboxData | SearchRequest | null;
}

/**
 * Single source of truth for modal state
 */
export const $activeModal = atom<ModalState>({ type: null });

/** Open state and initial search data travel together, even across a page swap. */
export const $searchRequest = computed($activeModal, (m) =>
  m.type === 'search' ? (m.data as SearchRequest | undefined) : undefined,
);

// Computed helpers for convenience
export const $isDrawerOpen = computed($activeModal, (m) => m.type === 'drawer');
export const $isReadingOpen = computed($activeModal, (m) => m.type === 'reading');
export const $isSearchOpen = computed($activeModal, (m) => m.type === 'search');
export const $isCommandOpen = computed($activeModal, (m) => m.type === 'command');
export const $codeFullscreenData = computed($activeModal, (m) =>
  m.type === 'codeFullscreen' ? (m.data as CodeBlockData) : null,
);
export const $diagramFullscreenData = computed($activeModal, (m) =>
  m.type === 'diagramFullscreen' ? (m.data as DiagramFullscreenData) : null,
);
export const $imageLightboxData = computed($activeModal, (m) =>
  m.type === 'imageLightbox' ? (m.data as ImageLightboxData) : null,
);
export const $isAnyModalOpen = computed($activeModal, (m) => m.type !== null);
export const $isSettingsOpen = computed($activeModal, (m) => m.type === 'settings');

/** Open the search modal optionally pre-seeded with a query string. */
export function openSearchWithQuery(query = '', quick = false): void {
  openModal('search', { query, quick });
}

/**
 * Open a modal with optional data
 */
export function openModal<T extends ModalType>(
  type: T,
  data?: T extends 'search'
    ? SearchRequest
    : T extends 'codeFullscreen'
      ? CodeBlockData
      : T extends 'diagramFullscreen'
        ? DiagramFullscreenData
        : T extends 'imageLightbox'
          ? ImageLightboxData
          : never,
): void {
  $activeModal.set({ type, data });
  // Settings stays non-modal, so switching from another modal must release its scroll lock.
  if (typeof document !== 'undefined') {
    document.body.style.overflow = type && type !== 'settings' ? 'hidden' : '';
  }
}

/**
 * Close the currently active modal
 */
export function closeModal(): void {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = '';
  }
  $activeModal.set({ type: null });
}

/**
 * Toggle a modal (open if closed, close if open)
 */
export function toggleModal(type: ModalType): void {
  if ($activeModal.get().type === type) {
    closeModal();
  } else {
    openModal(type);
  }
}

// Convenience functions for specific modals
export const closeDrawer = () => closeModal();
export const toggleDrawer = () => toggleModal('drawer');
export const toggleSettings = () => toggleModal('settings');

/**
 * Navigate between images in the lightbox without re-triggering scroll lock.
 * Directly mutates the atom to avoid openModal/closeModal side effects.
 */
export function navigateImage(direction: number): boolean {
  const modal = $activeModal.get();
  if (modal.type !== 'imageLightbox') return false;
  const data = modal.data as ImageLightboxData;
  const newIndex = data.currentIndex + direction;
  if (!direction || !Number.isInteger(newIndex) || newIndex < 0 || newIndex >= data.images.length) return false;
  const target = data.images[newIndex];
  $activeModal.set({
    type: 'imageLightbox',
    data: { ...data, src: target.src, alt: target.alt, currentIndex: newIndex },
  });
  return true;
}
