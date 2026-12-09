'use client'

/**
 * ShortcutProvider — owns the one keydown listener and the shortcut list dialog (ADR 031).
 * Mounted once in the root layout, behind the siteNav flag. Surfaces add their own keys with
 * `useShortcut`; the global "?" opens the list. Nothing fires while the global switch is off,
 * while the list is open, or while the visitor types in a field (see `resolveShortcut`).
 * Strings: ShortcutList namespace.
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { ShortcutContext } from '@/lib/hooks/shortcut-context'
import { useReadingPreference } from '@/lib/hooks/useReadingPreference'
import { LIST_SHORTCUT_KEY, resolveShortcut, withEntry, withoutEntry } from '@/lib/shortcuts'
import type { ShortcutEntry } from '@/lib/shortcuts'
import { ShortcutList } from './ShortcutList'

type ShortcutProviderProps = {
  children: ReactNode
}

export function ShortcutProvider({ children }: ShortcutProviderProps) {
  const t = useTranslations('ShortcutList')
  const { shortcuts } = useReadingPreference()
  const [entries, setEntries] = useState<readonly ShortcutEntry[]>([])
  const [listOpen, setListOpen] = useState(false)

  const register = useCallback((entry: ShortcutEntry) => {
    setEntries((current) => withEntry(current, entry))
    return () => setEntries((current) => withoutEntry(current, entry))
  }, [])

  const listEntry = useMemo<ShortcutEntry>(
    () => ({
      id: 'shortcut-list',
      key: LIST_SHORTCUT_KEY,
      label: t('global_list'),
      run: () => setListOpen(true),
    }),
    [t]
  )

  useEffect(() => {
    if (listOpen) return
    function onKeyDown(event: KeyboardEvent) {
      const entry = resolveShortcut(event, [listEntry, ...entries], shortcuts === 'on')
      if (!entry) return
      event.preventDefault()
      entry.run()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [entries, listEntry, listOpen, shortcuts])

  const value = useMemo(
    () => ({ register, entries, listOpen, setListOpen }),
    [register, entries, listOpen]
  )

  return (
    <ShortcutContext value={value}>
      {children}
      <ShortcutList globalEntries={[listEntry]} />
    </ShortcutContext>
  )
}
