'use client'

/**
 * NavSettings — the Reading and Shortcuts sections the site nav offers, in the "···" popover
 * (desktop) and at the foot of the phone panel. One component, so the two places cannot drift.
 * Each section is a labelled region under a heading of the level the host needs.
 * Strings: SiteNav namespace.
 */

import { useId } from 'react'
import { useTranslations } from 'next-intl'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { cn } from '@/lib/utils'
import { ReadingControl } from './ReadingControl'
import { ShortcutsControl } from './ShortcutsControl'

type NavSettingsProps = {
  /** Heading level of the section labels: h3 under the popover title, h2 in the phone panel. */
  headingAs: 'h2' | 'h3'
  className?: string
  sectionClassName?: string
  onShowList?: () => void
}

export function NavSettings({
  headingAs,
  className,
  sectionClassName,
  onShowList,
}: NavSettingsProps) {
  const t = useTranslations('SiteNav')
  const readingId = useId()
  const shortcutsId = useId()

  return (
    <div className={className}>
      <section aria-labelledby={readingId} className={cn('flex flex-col gap-sm', sectionClassName)}>
        <SectionLabel as={headingAs} id={readingId}>
          {t('reading_title')}
        </SectionLabel>
        <ReadingControl />
      </section>
      <section
        aria-labelledby={shortcutsId}
        className={cn('flex flex-col gap-sm', sectionClassName)}
      >
        <SectionLabel as={headingAs} id={shortcutsId}>
          {t('shortcuts_title')}
        </SectionLabel>
        <ShortcutsControl onShowList={onShowList} />
      </section>
    </div>
  )
}
