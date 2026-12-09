import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  applyReading,
  commitReading,
  isLayout,
  isMotion,
  isShortcuts,
  LAYOUT_KEY,
  loadReading,
  MOTION_KEY,
  READING_CHANGE_EVENT,
  readingFromAttributes,
  REDUCED_MOTION_QUERY,
  resolveReading,
  SERVER_READING,
  SHORTCUTS_KEY,
  storeReading,
} from './reading-preference'

type Stored = Partial<Record<string, string>>

function reader(stored: Stored) {
  return (key: string) => stored[key] ?? null
}

function fakeWindow(options: {
  stored?: Stored
  prefersReduced?: boolean
  storageThrows?: boolean
  matchMediaThrows?: boolean
}) {
  return {
    localStorage: {
      getItem: (key: string) => {
        if (options.storageThrows) throw new Error('blocked')
        return options.stored?.[key] ?? null
      },
    },
    matchMedia: (query: string) => {
      if (options.matchMediaThrows) throw new Error('unsupported')
      return { matches: query === REDUCED_MOTION_QUERY && options.prefersReduced === true }
    },
  } as unknown as Pick<Window, 'localStorage' | 'matchMedia'>
}

describe('resolveReading', () => {
  it('defaults to full motion and the plain column', () => {
    expect(resolveReading(reader({}), false)).toEqual({
      motion: 'full',
      layout: 'plain',
      shortcuts: 'on',
    })
  })

  it('follows prefers-reduced-motion when no motion is stored', () => {
    expect(resolveReading(reader({}), true).motion).toBe('reduced')
  })

  it('lets a stored motion value override the OS setting', () => {
    expect(resolveReading(reader({ [MOTION_KEY]: 'full' }), true).motion).toBe('full')
  })

  it('reads a stored layout', () => {
    expect(resolveReading(reader({ [LAYOUT_KEY]: 'narrative' }), false).layout).toBe('narrative')
  })

  it('reads a stored shortcuts choice, and defaults to on', () => {
    expect(resolveReading(reader({ [SHORTCUTS_KEY]: 'off' }), false).shortcuts).toBe('off')
    expect(resolveReading(reader({}), false).shortcuts).toBe('on')
  })

  it('ignores values it does not know', () => {
    const stored = { [MOTION_KEY]: 'sideways', [LAYOUT_KEY]: 'grid', [SHORTCUTS_KEY]: 'maybe' }
    expect(resolveReading(reader(stored), false)).toEqual({
      motion: 'full',
      layout: 'plain',
      shortcuts: 'on',
    })
  })

  it('falls back to the defaults when storage throws', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    expect(resolveReading(blocked, true)).toEqual({
      motion: 'reduced',
      layout: 'plain',
      shortcuts: 'on',
    })
  })
})

describe('loadReading', () => {
  it('reads storage and the OS setting through resolveReading', () => {
    const win = fakeWindow({ stored: { [LAYOUT_KEY]: 'narrative' }, prefersReduced: true })
    expect(loadReading(win)).toEqual({
      motion: 'reduced',
      layout: 'narrative',
      shortcuts: 'on',
    })
  })

  it('lets a stored choice beat the OS setting', () => {
    const win = fakeWindow({ stored: { [MOTION_KEY]: 'full' }, prefersReduced: true })
    expect(loadReading(win).motion).toBe('full')
  })

  it('uses the defaults when storage is blocked', () => {
    expect(loadReading(fakeWindow({ storageThrows: true, prefersReduced: true }))).toEqual({
      motion: 'reduced',
      layout: 'plain',
      shortcuts: 'on',
    })
  })

  it('treats a missing or failing matchMedia as no preference', () => {
    expect(loadReading(fakeWindow({ matchMediaThrows: true, prefersReduced: true }))).toEqual({
      motion: 'full',
      layout: 'plain',
      shortcuts: 'on',
    })
  })
})

describe('applyReading', () => {
  it('sets exactly the two attributes the CSS and components read', () => {
    const attributes: Record<string, string> = {}
    const root = { setAttribute: (name: string, value: string) => (attributes[name] = value) }
    applyReading(root as unknown as Element, {
      motion: 'reduced',
      layout: 'narrative',
      shortcuts: 'off',
    })
    expect(attributes).toEqual({
      'data-motion': 'reduced',
      'data-layout': 'narrative',
      'data-shortcuts': 'off',
    })
  })
})

describe('readingFromAttributes', () => {
  it('reads known values', () => {
    expect(
      readingFromAttributes({ motion: 'reduced', layout: 'narrative', shortcuts: 'off' })
    ).toEqual({
      motion: 'reduced',
      layout: 'narrative',
      shortcuts: 'off',
    })
  })

  it('uses the defaults for missing or unknown values', () => {
    expect(readingFromAttributes({ motion: null, layout: 'grid', shortcuts: 'maybe' })).toEqual({
      motion: 'full',
      layout: 'plain',
      shortcuts: 'on',
    })
  })
})

describe('SERVER_READING', () => {
  it('is the no-storage, no-preference reading', () => {
    expect(SERVER_READING).toEqual(resolveReading(reader({}), false))
  })
})

describe('isMotion and isLayout', () => {
  it('accept only the known values', () => {
    expect(isMotion('reduced')).toBe(true)
    expect(isMotion('narrative')).toBe(false)
    expect(isLayout('plain')).toBe(true)
    expect(isLayout('full')).toBe(false)
    expect(isLayout('')).toBe(false)
    expect(isShortcuts('off')).toBe(true)
    expect(isShortcuts('plain')).toBe(false)
  })
})

describe('storeReading', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('returns false instead of throwing when storage is unavailable', () => {
    // Vitest runs in Node: there is no window, which is the same "unavailable" path.
    expect(storeReading({ motion: 'reduced' })).toBe(false)
  })

  it('stores the shortcuts setting under its own key', () => {
    const setItem = vi.fn()
    vi.stubGlobal('window', { localStorage: { setItem } })
    expect(storeReading({ shortcuts: 'off' })).toBe(true)
    expect(setItem).toHaveBeenCalledWith(SHORTCUTS_KEY, 'off')
  })

  it('writes only the settings it is given', () => {
    const setItem = vi.fn()
    vi.stubGlobal('window', { localStorage: { setItem } })
    expect(storeReading({ layout: 'narrative' })).toBe(true)
    expect(setItem).toHaveBeenCalledTimes(1)
    expect(setItem).toHaveBeenCalledWith(LAYOUT_KEY, 'narrative')
  })
})

describe('commitReading', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('sets the attributes on <html> and announces the change on window', () => {
    const attributes: Record<string, string> = {}
    const events: string[] = []
    vi.stubGlobal('document', {
      documentElement: {
        setAttribute: (name: string, value: string) => (attributes[name] = value),
      },
    })
    vi.stubGlobal('window', { dispatchEvent: (event: Event) => events.push(event.type) })
    commitReading({ motion: 'reduced', layout: 'narrative', shortcuts: 'off' })
    expect(attributes).toEqual({
      'data-motion': 'reduced',
      'data-layout': 'narrative',
      'data-shortcuts': 'off',
    })
    expect(events).toEqual([READING_CHANGE_EVENT])
  })
})
