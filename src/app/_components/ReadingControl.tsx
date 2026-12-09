'use client'

/**
 * ReadingControl — the Reading section of the site nav: Motion (full or reduced) and Layout
 * (narrative or plain column), as two segmented controls over the reading preference store
 * (ADR 031). The preference is global, its effect is local: the note says that no page uses
 * the layout setting yet. Strings: ReadingControl namespace.
 */

import { useTranslations } from 'next-intl'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { useReadingPreference } from '@/lib/hooks/useReadingPreference'
import { isLayout, isMotion, LAYOUT_VALUES, MOTION_VALUES } from '@/lib/reading-preference'

export function ReadingControl() {
  const t = useTranslations('ReadingControl')
  const { motion, layout, setMotion, setLayout } = useReadingPreference()

  return (
    <div className="flex flex-col gap-md">
      <SegmentedControl
        label={t('motion_label')}
        value={motion}
        onValueChange={(value) => {
          if (typeof value === 'string' && isMotion(value)) setMotion(value)
        }}
        options={MOTION_VALUES.map((value) => ({ value, label: t(`motion_${value}`) }))}
      />
      <SegmentedControl
        label={t('layout_label')}
        value={layout}
        onValueChange={(value) => {
          if (typeof value === 'string' && isLayout(value)) setLayout(value)
        }}
        options={LAYOUT_VALUES.map((value) => ({ value, label: t(`layout_${value}`) }))}
      />
      <p className="text-caption text-ink-secondary">{t('layout_note')}</p>
    </div>
  )
}
