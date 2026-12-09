'use client'

/**
 * Shortcut context — what ShortcutProvider shares with the nav and with any surface.
 * `useShortcut` is how a surface registers a key while it is mounted, so the list shows
 * exactly the shortcuts of the page the visitor is on.
 */

import { createContext, useContext, useEffect, useRef } from 'react'
import type { ShortcutEntry } from '@/lib/shortcuts'

type ShortcutContextValue = {
  /** Registers an entry; returns the function that removes it. */
  register: (entry: ShortcutEntry) => () => void
  /** The entries surfaces have registered, in order. The global entries are not among them. */
  entries: readonly ShortcutEntry[]
  /** The keys that work on every page, listed first in the dialog. */
  globalEntries: readonly ShortcutEntry[]
  listOpen: boolean
  setListOpen: (open: boolean) => void
}

export const ShortcutContext = createContext<ShortcutContextValue | null>(null)

export function useShortcutContext(): ShortcutContextValue {
  const value = useContext(ShortcutContext)
  if (value === null) throw new Error('Shortcut hooks must be used inside <ShortcutProvider>')
  return value
}

/**
 * Registers a shortcut for as long as the calling component is mounted. `run` may change on every
 * render without re-registering; a change of id, key or label does re-register. No surface calls
 * it yet: it is the API the next surfaces use.
 */
export function useShortcut({ id, key, label, run }: ShortcutEntry) {
  const { register } = useShortcutContext()
  const runRef = useRef(run)

  useEffect(() => {
    runRef.current = run
  })

  useEffect(
    () => register({ id, key, label, run: () => runRef.current() }),
    [register, id, key, label]
  )
}
