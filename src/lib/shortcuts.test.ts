import { describe, expect, it, vi } from 'vitest'
import { hasOpenModal, isTypingTarget, resolveShortcut, withEntry, withoutEntry } from './shortcuts'
import type { ShortcutEntry } from './shortcuts'

function entry(id: string, key: string): ShortcutEntry {
  return { id, key, label: id, run: vi.fn() }
}

function keyEvent(key: string, overrides: Partial<Parameters<typeof resolveShortcut>[0]> = {}) {
  return {
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    repeat: false,
    isComposing: false,
    defaultPrevented: false,
    target: { tagName: 'BODY' },
    ...overrides,
  }
}

describe('isTypingTarget', () => {
  it('is true for inputs, textareas, selects and contenteditable', () => {
    expect(isTypingTarget({ tagName: 'INPUT' })).toBe(true)
    expect(isTypingTarget({ tagName: 'textarea' })).toBe(true)
    expect(isTypingTarget({ tagName: 'SELECT' })).toBe(true)
    expect(isTypingTarget({ tagName: 'DIV', isContentEditable: true })).toBe(true)
  })

  it('is true for custom widgets with role textbox or combobox', () => {
    const withRole = (role: string) => ({
      tagName: 'DIV',
      getAttribute: (name: string) => (name === 'role' ? role : null),
    })
    expect(isTypingTarget(withRole('textbox'))).toBe(true)
    expect(isTypingTarget(withRole('combobox'))).toBe(true)
    expect(isTypingTarget(withRole('button'))).toBe(false)
  })

  it('is false for other elements and for non-elements', () => {
    expect(isTypingTarget({ tagName: 'BUTTON' })).toBe(false)
    expect(isTypingTarget(null)).toBe(false)
    expect(isTypingTarget('x')).toBe(false)
  })
})

describe('resolveShortcut', () => {
  const list = entry('list', '?')
  const next = entry('next', 'n')

  it('returns the entry whose key was pressed', () => {
    expect(resolveShortcut(keyEvent('n'), [list, next], true)).toBe(next)
  })

  it('returns nothing for a key no entry uses', () => {
    expect(resolveShortcut(keyEvent('x'), [list, next], true)).toBeUndefined()
  })

  it('returns nothing when shortcuts are switched off', () => {
    expect(resolveShortcut(keyEvent('?'), [list], false)).toBeUndefined()
  })

  it('leaves Ctrl, Meta and Alt combinations to the browser', () => {
    expect(resolveShortcut(keyEvent('n', { ctrlKey: true }), [next], true)).toBeUndefined()
    expect(resolveShortcut(keyEvent('n', { metaKey: true }), [next], true)).toBeUndefined()
    expect(resolveShortcut(keyEvent('n', { altKey: true }), [next], true)).toBeUndefined()
  })

  it('ignores auto-repeat and events another handler already claimed', () => {
    expect(resolveShortcut(keyEvent('n', { repeat: true }), [next], true)).toBeUndefined()
    expect(resolveShortcut(keyEvent('n', { defaultPrevented: true }), [next], true)).toBeUndefined()
  })

  it('ignores keys while an IME is composing', () => {
    expect(resolveShortcut(keyEvent('n', { isComposing: true }), [next], true)).toBeUndefined()
  })

  it('ignores keys typed into a role=textbox or role=combobox widget', () => {
    const widget = { tagName: 'DIV', getAttribute: () => 'combobox' }
    expect(resolveShortcut(keyEvent('n', { target: widget }), [next], true)).toBeUndefined()
  })

  it('matches a lower-case letter entry with Caps Lock on, but not with Shift held', () => {
    expect(resolveShortcut(keyEvent('N'), [next], true)).toBe(next)
    expect(resolveShortcut(keyEvent('N', { shiftKey: true }), [next], true)).toBeUndefined()
  })

  it('matches a capital-letter entry only on the capital', () => {
    const capital = entry('capital', 'N')
    expect(resolveShortcut(keyEvent('N', { shiftKey: true }), [capital], true)).toBe(capital)
    expect(resolveShortcut(keyEvent('n'), [capital], true)).toBeUndefined()
  })

  it('ignores keys typed into a field', () => {
    const typing = keyEvent('n', { target: { tagName: 'INPUT' } })
    expect(resolveShortcut(typing, [next], true)).toBeUndefined()
  })

  it('takes the first entry when two share a key', () => {
    const other = entry('other', '?')
    expect(resolveShortcut(keyEvent('?'), [list, other], true)).toBe(list)
  })
})

describe('hasOpenModal', () => {
  it('is true when the document holds an aria-modal element or an open dialog', () => {
    expect(hasOpenModal({ querySelector: () => ({}) as Element })).toBe(true)
  })

  it('is false when nothing modal is open', () => {
    expect(hasOpenModal({ querySelector: () => null })).toBe(false)
  })
})

describe('withEntry and withoutEntry', () => {
  it('adds a new entry at the end', () => {
    const a = entry('a', 'a')
    const b = entry('b', 'b')
    expect(withEntry([a], b)).toEqual([a, b])
  })

  it('replaces an entry with the same id in place', () => {
    const a = entry('a', 'a')
    const b = entry('b', 'b')
    const a2 = entry('a', 'z')
    expect(withEntry([a, b], a2)).toEqual([a2, b])
  })

  it('removes only the exact entry that was registered', () => {
    const a = entry('a', 'a')
    const a2 = entry('a', 'z')
    expect(withoutEntry([a2], a)).toEqual([a2])
    expect(withoutEntry([a2], a2)).toEqual([])
  })
})
