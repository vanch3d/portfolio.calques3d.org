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
  /** The entries surfaces have registered, in order. The global list key is not among them. */
  entries: readonly ShortcutEntry[]
  listOpen: boolean
  setListOpen: (open: boolean) => void
}

export const ShortcutContext = createContext<ShortcutContextValue | null>(null)

export function useShortcutContext(): ShortcutContextValue {
  const value = useContext(ShortcutContext)
  if (value === null) throw new Error('Shortcut hooks must be used inside <ShortcutProvider>')
  return value
}

/** Opens and closes the shortcut list dialog. */
export function useShortcutList() {
  const { listOpen, setListOpen } = useShortcutContext()
  return { listOpen, setListOpen }
}

type UseShortcutOptions = Omit<ShortcutEntry, 'run'> & { run: () => void }

/**
 * Registers a shortcut for as long as the calling component is mounted. `run` may change on every
 * render without re-registering; a change of id, key or label does re-register.
 */
export function useShortcut({ id, key, label, run }: UseShortcutOptions) {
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
