'use client'

/**
 * ShortcutsControl — the Shortcuts section of the site nav: the global on/off switch (WCAG 2.1.4,
 * single-character shortcuts must be switchable) and a button that opens the list. The switch
 * state is the reading store's `shortcuts` setting (ADR 031). Strings: ShortcutsControl namespace.
 */

import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/Button'
import { Switch } from '@/components/ui/Switch'
import { useShortcutList } from '@/lib/hooks/shortcut-context'
import { useReadingPreference } from '@/lib/hooks/useReadingPreference'

type ShortcutsControlProps = {
  /** Called just before the list opens, so the popover or panel holding this control can close. */
  onShowList?: () => void
}

export function ShortcutsControl({ onShowList }: ShortcutsControlProps) {
  const t = useTranslations('ShortcutsControl')
  const { shortcuts, setShortcuts } = useReadingPreference()
  const { setListOpen } = useShortcutList()

  return (
    <div className="flex flex-col gap-sm">
      <Switch
        label={t('switch_label')}
        checked={shortcuts === 'on'}
        onCheckedChange={(checked) => setShortcuts(checked ? 'on' : 'off')}
      />
      <Button
        variant="secondary"
        onClick={() => {
          onShowList?.()
          setListOpen(true)
        }}
      >
        {t('show_list')}
      </Button>
      <p className="text-caption text-ink-secondary">
        {shortcuts === 'on' ? t('hint_on') : t('hint_off')}
      </p>
    </div>
  )
}
