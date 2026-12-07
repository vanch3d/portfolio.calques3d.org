import { getTranslations } from 'next-intl/server'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { NavItem } from '@/components/ui/NavItem'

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
    </>
  )
}
