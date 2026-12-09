/**
 * Shortcuts — the pure rules behind the keyboard shortcuts (ADR 031, WCAG 2.1.4).
 *
 * A shortcut is a single character and a function. The provider (ShortcutProvider) owns the one
 * keydown listener; this module decides whether a key event should fire one. Single-character
 * shortcuts are only safe when they can be turned off, so `enabled` comes from the global switch,
 * and a key typed into a field, or with a modifier held, is never a shortcut.
 */

export type ShortcutEntry = {
  /** Stable id: registering the same id again replaces the entry. */
  id: string
  /** The `KeyboardEvent.key` value, for example '?'. */
  key: string
  /** What it does, already translated by whoever registers it. */
  label: string
  run: () => void
}

/** The key that opens the shortcut list, on every page. */
export const LIST_SHORTCUT_KEY = '?'

type KeyEventLike = {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  shiftKey: boolean
  repeat: boolean
  isComposing: boolean
  defaultPrevented: boolean
  target: unknown
}

type MaybeElement = {
  tagName?: unknown
  isContentEditable?: unknown
  getAttribute?: unknown
}

const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT']
const TYPING_ROLES = ['textbox', 'combobox']

/**
 * True when the key is going into a field: typing a "?" there is text, not a command. Covers
 * form controls, contenteditable, and custom widgets that declare role textbox or combobox.
 */
export function isTypingTarget(target: unknown): boolean {
  if (typeof target !== 'object' || target === null) return false
  const { tagName, isContentEditable, getAttribute } = target as MaybeElement
  if (isContentEditable === true) return true
  if (typeof tagName === 'string' && TYPING_TAGS.includes(tagName.toUpperCase())) return true
  if (typeof getAttribute !== 'function') return false
  const role: unknown = getAttribute.call(target, 'role')
  return typeof role === 'string' && TYPING_ROLES.includes(role.toLowerCase())
}

/** True when a modal dialog is open anywhere in the document, so keys belong to it. */
export function hasOpenModal(doc: Pick<Document, 'querySelector'>): boolean {
  return doc.querySelector('[aria-modal="true"], dialog[open]') !== null
}

/**
 * A lower-case letter entry also matches its capital when Shift is not held (Caps Lock on), so the
 * keys do not stop working with Caps Lock. With Shift held it is a different chord and does not
 * match. Any other key, and any capital entry, matches exactly.
 */
function matchesKey(event: KeyEventLike, key: string): boolean {
  if (event.key === key) return true
  const isLowerLetter = key.length === 1 && key !== key.toUpperCase()
  return isLowerLetter && !event.shiftKey && event.key === key.toUpperCase()
}

/**
 * The entry a key event should run, or undefined. Nothing runs when shortcuts are off, when
 * another handler already claimed the event, on auto-repeat, while an IME composes, with Ctrl,
 * Meta or Alt held (those belong to the browser and the OS), or while typing in a field. Shift is
 * allowed: "?" needs it. Callers pass `enabled: false` while another modal is open.
 */
export function resolveShortcut(
  event: KeyEventLike,
  entries: readonly ShortcutEntry[],
  enabled: boolean
): ShortcutEntry | undefined {
  if (!enabled || event.defaultPrevented || event.repeat || event.isComposing) return undefined
  if (event.ctrlKey || event.metaKey || event.altKey) return undefined
  if (isTypingTarget(event.target)) return undefined
  return entries.find((entry) => matchesKey(event, entry.key))
}

/** Adds or replaces an entry by id, keeping the order of first registration. */
export function withEntry(
  entries: readonly ShortcutEntry[],
  entry: ShortcutEntry
): ShortcutEntry[] {
  const index = entries.findIndex((existing) => existing.id === entry.id)
  if (index === -1) return [...entries, entry]
  return entries.map((existing, position) => (position === index ? entry : existing))
}

/** Removes the entry only if it is still the one that was registered (a newer one with the same id stays). */
export function withoutEntry(
  entries: readonly ShortcutEntry[],
  entry: ShortcutEntry
): ShortcutEntry[] {
  return entries.filter((existing) => existing !== entry)
}
