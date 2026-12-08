import { describe, expect, it } from 'vitest'
import {
  applyReading,
  LAYOUT_KEY,
  loadReading,
  MOTION_KEY,
  readingFromAttributes,
  REDUCED_MOTION_QUERY,
  resolveReading,
  SERVER_READING,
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
    expect(resolveReading(reader({}), false)).toEqual({ motion: 'full', layout: 'plain' })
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

  it('ignores values it does not know', () => {
    const stored = { [MOTION_KEY]: 'sideways', [LAYOUT_KEY]: 'grid' }
    expect(resolveReading(reader(stored), false)).toEqual({ motion: 'full', layout: 'plain' })
  })

  it('falls back to the defaults when storage throws', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    expect(resolveReading(blocked, true)).toEqual({ motion: 'reduced', layout: 'plain' })
  })
})

describe('loadReading', () => {
  it('reads storage and the OS setting through resolveReading', () => {
    const win = fakeWindow({ stored: { [LAYOUT_KEY]: 'narrative' }, prefersReduced: true })
    expect(loadReading(win)).toEqual({ motion: 'reduced', layout: 'narrative' })
  })

  it('lets a stored choice beat the OS setting', () => {
    const win = fakeWindow({ stored: { [MOTION_KEY]: 'full' }, prefersReduced: true })
    expect(loadReading(win).motion).toBe('full')
  })

  it('uses the defaults when storage is blocked', () => {
    expect(loadReading(fakeWindow({ storageThrows: true, prefersReduced: true }))).toEqual({
      motion: 'reduced',
      layout: 'plain',
    })
  })

  it('treats a missing or failing matchMedia as no preference', () => {
    expect(loadReading(fakeWindow({ matchMediaThrows: true, prefersReduced: true }))).toEqual({
      motion: 'full',
      layout: 'plain',
    })
  })
})

describe('applyReading', () => {
  it('sets exactly the two attributes the CSS and components read', () => {
    const attributes: Record<string, string> = {}
    const root = { setAttribute: (name: string, value: string) => (attributes[name] = value) }
    applyReading(root as unknown as Element, { motion: 'reduced', layout: 'narrative' })
    expect(attributes).toEqual({ 'data-motion': 'reduced', 'data-layout': 'narrative' })
  })
})

describe('readingFromAttributes', () => {
  it('reads known values', () => {
    expect(readingFromAttributes('reduced', 'narrative')).toEqual({
      motion: 'reduced',
      layout: 'narrative',
    })
  })

  it('uses the defaults for missing or unknown values', () => {
    expect(readingFromAttributes(null, 'grid')).toEqual({ motion: 'full', layout: 'plain' })
  })
})

describe('SERVER_READING', () => {
  it('is the no-storage, no-preference reading', () => {
    expect(SERVER_READING).toEqual(resolveReading(reader({}), false))
  })
})

describe('storeReading', () => {
  it('returns false instead of throwing when storage is unavailable', () => {
    // Vitest runs in Node: there is no window, which is the same "unavailable" path.
    expect(storeReading(MOTION_KEY, 'reduced')).toBe(false)
  })
})
