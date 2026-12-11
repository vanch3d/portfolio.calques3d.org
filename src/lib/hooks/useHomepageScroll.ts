import { useEffect } from 'react'
import { setNavRevealed } from '@/lib/nav-reveal'

type UseHomepageScrollOptions = {
  heroId: string
  nameId: string
  navTrigger?: number
  fadeStart?: number
  fadeEnd?: number
}

/**
 * Home page scroll: fades the hero name out and publishes whether the fixed site bar is revealed
 * (past `navTrigger` of the hero height). The bar itself reads that through `useNavRevealed`.
 * The elements are looked up on every scroll, not once, so a re-created element cannot go stale.
 */
export function useHomepageScroll({
  heroId,
  nameId,
  navTrigger = 0.3,
  fadeStart = 0.15,
  fadeEnd = 0.3,
}: UseHomepageScrollOptions): void {
  useEffect(() => {
    function onScroll() {
      const hero = document.getElementById(heroId)
      if (!hero) return
      const progress = window.scrollY / hero.offsetHeight
      const t = Math.max(0, Math.min(1, (progress - fadeStart) / (fadeEnd - fadeStart)))
      const name = document.getElementById(nameId)
      if (name) name.style.opacity = String(1 - t)
      setNavRevealed(progress > navTrigger)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      setNavRevealed(false)
    }
  }, [heroId, nameId, navTrigger, fadeStart, fadeEnd])
}
