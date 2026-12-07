import { getTranslations } from 'next-intl/server'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { NavItem } from '@/components/ui/NavItem'
import {
  PopoverClose,
  PopoverContent,
  PopoverRoot,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/Popover'
import { MenuContent, MenuLinkItem, MenuRoot, MenuTrigger } from '@/components/ui/Menu'
import { DialogContent, DialogRoot, DialogTrigger } from '@/components/ui/Dialog'
import { Switch } from '@/components/ui/Switch'
import { SegmentedControl } from '@/components/ui/SegmentedControl'

export async function NavigationAtomsSpecimens() {
  const t = await getTranslations('LabNavAtoms')

  return (
    <>
      <section aria-labelledby="atom-nav-item-heading">
        <SectionLabel as="h2" id="atom-nav-item-heading" className="mb-md">
          {t('nav_item_heading')}
        </SectionLabel>
        <p className="mb-lg max-w-prose font-body text-body leading-body text-ink-secondary">
          {t('nav_item_intro')}
        </p>
        <nav
          aria-label={t('nav_item_aria')}
          className="flex flex-wrap items-center gap-lg border-t-ghost border-ink-ghost pt-lg"
        >
          <NavItem href="/" variant="home">
            {t('nav_item_home')}
          </NavItem>
          <NavItem href="/research">{t('nav_item_rest')}</NavItem>
          <NavItem href="/engineering" current>
            {t('nav_item_current')}
          </NavItem>
        </nav>
      </section>

      <hr className="my-2xl border-t-ghost border-none border-ink-ghost" aria-hidden="true" />

      <section aria-labelledby="atom-popover-heading">
        <SectionLabel as="h2" id="atom-popover-heading" className="mb-md">
          {t('popover_heading')}
        </SectionLabel>
        <p className="mb-lg max-w-prose font-body text-body leading-body text-ink-secondary">
          {t('popover_intro')}
        </p>
        <div className="border-t-ghost border-ink-ghost pt-lg">
          <PopoverRoot>
            <PopoverTrigger>{t('popover_trigger')}</PopoverTrigger>
            <PopoverContent align="start">
              <div className="flex flex-col gap-sm p-md">
                <PopoverTitle>{t('popover_title')}</PopoverTitle>
                <p className="font-body text-caption leading-caption text-ink-secondary">
                  {t('popover_body')}
                </p>
                <PopoverClose>{t('popover_close')}</PopoverClose>
              </div>
            </PopoverContent>
          </PopoverRoot>
        </div>
      </section>

      <hr className="my-2xl border-t-ghost border-none border-ink-ghost" aria-hidden="true" />

      <section aria-labelledby="atom-menu-heading">
        <SectionLabel as="h2" id="atom-menu-heading" className="mb-md">
          {t('menu_heading')}
        </SectionLabel>
        <p className="mb-lg max-w-prose font-body text-body leading-body text-ink-secondary">
          {t('menu_intro')}
        </p>
        <div className="border-t-ghost border-ink-ghost pt-lg">
          <MenuRoot>
            <MenuTrigger>{t('menu_trigger')}</MenuTrigger>
            <MenuContent align="start">
              <MenuLinkItem href="/research">{t('menu_row_rest')}</MenuLinkItem>
              <MenuLinkItem href="/engineering" current>
                {t('menu_row_current')}
              </MenuLinkItem>
              <MenuLinkItem href="/lab">{t('menu_row_other')}</MenuLinkItem>
            </MenuContent>
          </MenuRoot>
        </div>
      </section>

      <hr className="my-2xl border-t-ghost border-none border-ink-ghost" aria-hidden="true" />

      <section aria-labelledby="atom-dialog-heading">
        <SectionLabel as="h2" id="atom-dialog-heading" className="mb-md">
          {t('dialog_heading')}
        </SectionLabel>
        <p className="mb-lg max-w-prose font-body text-body leading-body text-ink-secondary">
          {t('dialog_intro')}
        </p>
        <div className="border-t-ghost border-ink-ghost pt-lg">
          <DialogRoot>
            <DialogTrigger>{t('dialog_trigger')}</DialogTrigger>
            <DialogContent title={t('dialog_title')}>
              <p className="font-body text-caption leading-caption text-ink-secondary">
                {t('dialog_body')}
              </p>
            </DialogContent>
          </DialogRoot>
        </div>
      </section>

      <hr className="my-2xl border-t-ghost border-none border-ink-ghost" aria-hidden="true" />

      <section aria-labelledby="atom-switch-heading">
        <SectionLabel as="h2" id="atom-switch-heading" className="mb-md">
          {t('switch_heading')}
        </SectionLabel>
        <p className="mb-lg max-w-prose font-body text-body leading-body text-ink-secondary">
          {t('switch_intro')}
        </p>
        <div className="grid max-w-popover grid-cols-1 gap-sm border-t-ghost border-ink-ghost pt-lg">
          <Switch label={t('switch_label')} />
          <Switch label={t('switch_label')} defaultChecked />
          <Switch label={t('switch_label_disabled')} disabled />
          <Switch label={t('switch_label_disabled')} disabled defaultChecked />
        </div>
      </section>

      <hr className="my-2xl border-t-ghost border-none border-ink-ghost" aria-hidden="true" />

      <section aria-labelledby="atom-segmented-heading">
        <SectionLabel as="h2" id="atom-segmented-heading" className="mb-md">
          {t('segmented_heading')}
        </SectionLabel>
        <p className="mb-lg max-w-prose font-body text-body leading-body text-ink-secondary">
          {t('segmented_intro')}
        </p>
        <div className="flex max-w-popover flex-col gap-md border-t-ghost border-ink-ghost pt-lg">
          <SegmentedControl
            label={t('segmented_label_motion')}
            defaultValue="full"
            options={[
              { value: 'full', label: t('segmented_option_full') },
              { value: 'reduced', label: t('segmented_option_reduced') },
            ]}
          />
          <SegmentedControl
            label={t('segmented_label_layout')}
            defaultValue="plain"
            options={[
              { value: 'narrative', label: t('segmented_option_narrative') },
              { value: 'plain', label: t('segmented_option_plain') },
            ]}
          />
          <SegmentedControl
            label={t('segmented_label_size')}
            defaultValue="medium"
            options={[
              { value: 'small', label: t('segmented_option_small') },
              { value: 'medium', label: t('segmented_option_medium') },
              { value: 'large', label: t('segmented_option_large') },
            ]}
          />
        </div>
      </section>
    </>
  )
}
