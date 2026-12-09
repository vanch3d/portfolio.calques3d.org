'use client'

/**
 * ShortcutProvider — owns the one keydown listener and the shortcut list dialog (ADR 031).
 * Mounted once in the root layout, behind the siteNav flag. Surfaces add their own keys with
 * `useShortcut`; the global "?" opens the list, and closes it again while it is open. Nothing
 * else fires while the global switch is off, while the list is open, while another modal is
 * open, or while the visitor types in a field (see `resolveShortcut`).
 * Strings: ShortcutProvider namespace.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { ShortcutContext } from '@/lib/hooks/useShortcut'
import { useReadingPreference } from '@/lib/hooks/useReadingPreference'
import {
  hasOpenModal,
  LIST_SHORTCUT_KEY,
  resolveShortcut,
  withEntry,
  withoutEntry,
} from '@/lib/shortcuts'
import type { ShortcutEntry } from '@/lib/shortcuts'
import { ShortcutList } from './ShortcutList'

type ShortcutProviderProps = {
  children: ReactNode
}

export function ShortcutProvider({ children }: ShortcutProviderProps) {
  const t = useTranslations('ShortcutProvider')
  const { shortcuts } = useReadingPreference()
  const [entries, setEntries] = useState<readonly ShortcutEntry[]>([])
  const [listOpen, setListOpen] = useState(false)

  const register = useCallback((entry: ShortcutEntry) => {
    setEntries((current) => withEntry(current, entry))
    return () => setEntries((current) => withoutEntry(current, entry))
  }, [])

  const globalEntries = useMemo<readonly ShortcutEntry[]>(
    () => [
      {
        id: 'shortcut-list',
        key: LIST_SHORTCUT_KEY,
        label: t('global_list'),
        run: () => setListOpen((open) => !open),
      },
    ],
    [t]
  )

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const modalElsewhere = !listOpen && hasOpenModal(document)
      const active = listOpen ? globalEntries : [...globalEntries, ...entries]
      const entry = resolveShortcut(event, active, shortcuts === 'on' && !modalElsewhere)
      if (!entry) return
      event.preventDefault()
      entry.run()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [entries, globalEntries, listOpen, shortcuts])

  const value = useMemo(
    () => ({ register, entries, globalEntries, listOpen, setListOpen }),
    [register, entries, globalEntries, listOpen]
  )

  return (
    <ShortcutContext value={value}>
      {children}
      <ShortcutList />
    </ShortcutContext>
  )
}
