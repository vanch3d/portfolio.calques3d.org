'use client'

/**
 * ShortcutList — the dialog that lists the keyboard shortcuts: the global ones, then the ones
 * the current surface has registered. It lists them even when shortcuts are switched off, and
 * says so. Opened by the "?" key or by the "Show list" button in the nav popover.
 * Strings: ShortcutList namespace.
 */

import { useId } from 'react'
import { useTranslations } from 'next-intl'
import { DialogContent, DialogRoot } from '@/components/ui/Dialog'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { useShortcutContext } from '@/lib/hooks/shortcut-context'
import { useReadingPreference } from '@/lib/hooks/useReadingPreference'
import type { ShortcutEntry } from '@/lib/shortcuts'

type ShortcutGroupProps = {
  heading: string
  entries: readonly ShortcutEntry[]
  empty?: string
}

function ShortcutGroup({ heading, entries, empty }: ShortcutGroupProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-sm">
      <SectionLabel as="h3" id={headingId}>
        {heading}
      </SectionLabel>
      {entries.length === 0 ? (
        <p className="text-caption text-ink-secondary">{empty}</p>
      ) : (
        <dl className="flex flex-col">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-baseline gap-md border-t-ghost border-ink-ghost py-sm first:border-t-0"
            >
              <dt>
                <kbd className="border-medium border-ink-secondary px-sm py-xs label">
                  {entry.key}
                </kbd>
              </dt>
              <dd className="text-body text-ink">{entry.label}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

type ShortcutListProps = {
  globalEntries: readonly ShortcutEntry[]
}

export function ShortcutList({ globalEntries }: ShortcutListProps) {
  const t = useTranslations('ShortcutList')
  const { entries, listOpen, setListOpen } = useShortcutContext()
  const { shortcuts } = useReadingPreference()

  return (
    <DialogRoot open={listOpen} onOpenChange={setListOpen}>
      <DialogContent title={t('title')}>
        <div className="flex flex-col gap-lg">
          {shortcuts === 'off' ? <p className="text-body text-ink">{t('off_note')}</p> : null}
          <ShortcutGroup heading={t('global_heading')} entries={globalEntries} />
          <ShortcutGroup heading={t('local_heading')} entries={entries} empty={t('local_empty')} />
        </div>
      </DialogContent>
    </DialogRoot>
  )
}
