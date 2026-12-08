'use client'

/**
 * useReadingPreference — the client store for the reading preference (ADR 031).
 *
 * The source of truth in the page is the pair of attributes on <html>, set once the page has
 * hydrated by ReadingPreferenceApplier. This hook reads them back and, on a change, writes
 * localStorage and the attributes together, then tells every subscriber. The server snapshot is
 * the default reading, so the first render matches the static HTML.
 */

import { useCallback, useSyncExternalStore } from 'react'
import {
  applyReading,
  LAYOUT_KEY,
  MOTION_KEY,
  READING_CHANGE_EVENT,
  readingFromAttributes,
  SERVER_READING,
  storeReading,
} from '@/lib/reading-preference'
import type { Layout, Motion, Reading } from '@/lib/reading-preference'

// getSnapshot must return the same object until a value changes, or React re-renders forever.
let snapshot: Reading = SERVER_READING

function readSnapshot(): Reading {
  const root = document.documentElement
  const next = readingFromAttributes(
    root.getAttribute('data-motion'),
    root.getAttribute('data-layout')
  )
  if (next.motion !== snapshot.motion || next.layout !== snapshot.layout) snapshot = next
  return snapshot
}

function subscribe(onChange: () => void) {
  window.addEventListener(READING_CHANGE_EVENT, onChange)
  return () => window.removeEventListener(READING_CHANGE_EVENT, onChange)
}

function change(key: typeof MOTION_KEY | typeof LAYOUT_KEY, value: Motion | Layout) {
  storeReading(key, value) // when storage is blocked the attribute still changes for this visit
  const current = readSnapshot()
  applyReading(
    document.documentElement,
    key === MOTION_KEY
      ? { ...current, motion: value as Motion }
      : { ...current, layout: value as Layout }
  )
  window.dispatchEvent(new Event(READING_CHANGE_EVENT))
}

export function useReadingPreference() {
  const reading = useSyncExternalStore(subscribe, readSnapshot, () => SERVER_READING)
  const setMotion = useCallback((value: Motion) => change(MOTION_KEY, value), [])
  const setLayout = useCallback((value: Layout) => change(LAYOUT_KEY, value), [])
  return { ...reading, setMotion, setLayout }
}
