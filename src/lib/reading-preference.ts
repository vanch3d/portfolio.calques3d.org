/**
 * Reading preference — the one place that knows the keys, the values and the defaults (ADR 031).
 *
 * Three settings, stored in localStorage and applied to <html> as attributes once the page has
 * hydrated (ReadingPreferenceApplier):
 *   motion  full | reduced     default: reduced when the OS asks for reduced motion, else full
 *   layout  narrative | plain  default: plain (the JavaScript-free reading)
 *   shortcuts  on | off        default: on (single-character shortcuts, WCAG 2.1.4)
 *
 * Nothing here is injected into the page as a string. Storage that is missing, blocked or holding
 * junk falls back to the defaults and never throws.
 */

export const MOTION_VALUES = ['full', 'reduced'] as const
export const LAYOUT_VALUES = ['narrative', 'plain'] as const

export const SHORTCUTS_VALUES = ['on', 'off'] as const

export type Motion = (typeof MOTION_VALUES)[number]
export type Layout = (typeof LAYOUT_VALUES)[number]
export type Shortcuts = (typeof SHORTCUTS_VALUES)[number]
export type Reading = { motion: Motion; layout: Layout; shortcuts: Shortcuts }

export const MOTION_KEY = 'reading-motion'
export const LAYOUT_KEY = 'reading-layout'
export const SHORTCUTS_KEY = 'reading-shortcuts'

export const DEFAULT_LAYOUT: Layout = 'plain'
export const DEFAULT_SHORTCUTS: Shortcuts = 'on'

/** What the server renders and what the client assumes before it has read anything. */
export const SERVER_READING: Reading = {
  motion: 'full',
  layout: DEFAULT_LAYOUT,
  shortcuts: DEFAULT_SHORTCUTS,
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** Dispatched on window after the attributes change, so mounted controls re-read them. */
export const READING_CHANGE_EVENT = 'reading-preference-change'

function pick<T extends string>(values: readonly T[], raw: string | null): T | undefined {
  return values.find((value) => value === raw)
}

/** `read` returns the stored string for a key, or null; it may throw (private mode). */
export function resolveReading(
  read: (key: string) => string | null,
  prefersReducedMotion: boolean
): Reading {
  const safeRead = (key: string): string | null => {
    try {
      return read(key)
    } catch {
      return null
    }
  }
  return {
    motion:
      pick(MOTION_VALUES, safeRead(MOTION_KEY)) ?? (prefersReducedMotion ? 'reduced' : 'full'),
    layout: pick(LAYOUT_VALUES, safeRead(LAYOUT_KEY)) ?? DEFAULT_LAYOUT,
    shortcuts: pick(SHORTCUTS_VALUES, safeRead(SHORTCUTS_KEY)) ?? DEFAULT_SHORTCUTS,
  }
}

/** The stored reading for this browser: storage and the OS setting, through `resolveReading`. */
export function loadReading(win: Pick<Window, 'localStorage' | 'matchMedia'>): Reading {
  let prefersReducedMotion = false
  try {
    prefersReducedMotion = win.matchMedia(REDUCED_MOTION_QUERY).matches
  } catch {
    // no matchMedia: treat as no preference
  }
  return resolveReading((key) => win.localStorage.getItem(key), prefersReducedMotion)
}

/** Sets the attributes the CSS and the components key off. The only thing written to the page. */
export function applyReading(root: Element, reading: Reading): void {
  root.setAttribute('data-motion', reading.motion)
  root.setAttribute('data-layout', reading.layout)
  root.setAttribute('data-shortcuts', reading.shortcuts)
}

/** Reads back what was applied to <html>; an unknown or missing value is the default. */
export function readingFromAttributes(
  motion: string | null,
  layout: string | null,
  shortcuts: string | null
): Reading {
  return {
    motion: pick(MOTION_VALUES, motion) ?? SERVER_READING.motion,
    layout: pick(LAYOUT_VALUES, layout) ?? DEFAULT_LAYOUT,
    shortcuts: pick(SHORTCUTS_VALUES, shortcuts) ?? DEFAULT_SHORTCUTS,
  }
}

export function isMotion(value: string): value is Motion {
  return pick(MOTION_VALUES, value) !== undefined
}

export function isLayout(value: string): value is Layout {
  return pick(LAYOUT_VALUES, value) !== undefined
}

export function isShortcuts(value: string): value is Shortcuts {
  return pick(SHORTCUTS_VALUES, value) !== undefined
}

/** Persists the settings given. Returns false when storage is unavailable; the attributes still change. */
export function storeReading(update: Partial<Reading>): boolean {
  try {
    if (update.motion) window.localStorage.setItem(MOTION_KEY, update.motion)
    if (update.layout) window.localStorage.setItem(LAYOUT_KEY, update.layout)
    if (update.shortcuts) window.localStorage.setItem(SHORTCUTS_KEY, update.shortcuts)
    return true
  } catch {
    return false
  }
}

/**
 * Applies a reading to <html> and tells everything mounted that it changed, by dispatching
 * READING_CHANGE_EVENT on window. The one place that pairs the two, so the applier and the
 * store hook cannot drift on the protocol.
 */
export function commitReading(reading: Reading): void {
  applyReading(document.documentElement, reading)
  window.dispatchEvent(new Event(READING_CHANGE_EVENT))
}
