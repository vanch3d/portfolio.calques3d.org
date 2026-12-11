'use client'

import { useHomepageScroll } from '@/lib/hooks/useHomepageScroll'

export function HomepageScrollHandler() {
  useHomepageScroll({ heroId: 'hero', nameId: 'canvas-name' })
  return null
}
