'use client'

/**
 * NavSettings — the Reading and Shortcuts sections the site nav offers, in the "···" popover
 * (desktop) and at the foot of the phone panel. One component, so the two places cannot drift.
 * Each section is a labelled region under a heading of the level the host needs.
 * Strings: SiteNav namespace.
 */

import { useId } from 'react'
import type { ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { cn } from '@/lib/utils'
import { ReadingControl } from './ReadingControl'
import { ShortcutsControl } from './ShortcutsControl'

type NavSettingsSectionProps = {
  title: string
  headingAs: 'h2' | 'h3'
  className?: string
  children: ReactNode
}

function NavSettingsSection({ title, headingAs, className, children }: NavSettingsSectionProps) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className={cn('flex flex-col gap-sm', className)}>
      <SectionLabel as={headingAs} id={headingId}>
        {title}
      </SectionLabel>
      {children}
    </section>
  )
}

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

  return (
    <div className={className}>
      <NavSettingsSection
        title={t('reading_title')}
        headingAs={headingAs}
        className={sectionClassName}
      >
        <ReadingControl />
      </NavSettingsSection>
      <NavSettingsSection
        title={t('shortcuts_title')}
        headingAs={headingAs}
        className={sectionClassName}
      >
        <ShortcutsControl onShowList={onShowList} />
      </NavSettingsSection>
    </div>
  )
}
