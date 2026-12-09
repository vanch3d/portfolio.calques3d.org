'use client'

/**
 * ReadingPreferenceApplier — renders nothing. Once the page has hydrated it reads the stored
 * reading preference (and the OS reduced-motion setting) and sets data-motion and data-layout on
 * <html>, which the CSS and the Reading control key off (ADR 031). No script is injected into the
 * page: until this runs, the page is the plain column, and the reduced-motion media query in the
 * base CSS already covers motion.
 */

import { useLayoutEffect } from 'react'
import { commitReading, loadReading } from '@/lib/reading-preference'

export function ReadingPreferenceApplier() {
  useLayoutEffect(() => {
    commitReading(loadReading(window))
  }, [])

  return null
}
