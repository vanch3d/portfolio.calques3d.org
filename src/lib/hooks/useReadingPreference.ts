'use client'

/**
 * useReadingPreference — the client store for the reading preference (ADR 031).
 *
 * The source of truth in the page is the attributes on <html>, set once the page has
 * hydrated by ReadingPreferenceApplier. This hook reads them back and, on a change, persists the
 * setting and commits the new reading to the page, which notifies every subscriber. The server
 * snapshot is the default reading, so the first render matches the static HTML.
 */

import { useCallback, useSyncExternalStore } from 'react'
import {
  commitReading,
  READING_CHANGE_EVENT,
  readingFromAttributes,
  SERVER_READING,
  storeReading,
} from '@/lib/reading-preference'
import type { Layout, Motion, Reading, Shortcuts } from '@/lib/reading-preference'

// getSnapshot must return the same object until a value changes, or React re-renders forever.
let snapshot: Reading = SERVER_READING

function readSnapshot(): Reading {
  const root = document.documentElement
  const next = readingFromAttributes({
    motion: root.getAttribute('data-motion'),
    layout: root.getAttribute('data-layout'),
    shortcuts: root.getAttribute('data-shortcuts'),
  })
  if (
    next.motion !== snapshot.motion ||
    next.layout !== snapshot.layout ||
    next.shortcuts !== snapshot.shortcuts
  )
    snapshot = next
  return snapshot
}

function subscribe(onChange: () => void) {
  window.addEventListener(READING_CHANGE_EVENT, onChange)
  return () => window.removeEventListener(READING_CHANGE_EVENT, onChange)
}

function change(update: Partial<Reading>) {
  storeReading(update) // when storage is blocked the attributes still change for this visit
  commitReading({ ...readSnapshot(), ...update })
}

export function useReadingPreference() {
  const reading = useSyncExternalStore(subscribe, readSnapshot, () => SERVER_READING)
  const setMotion = useCallback((motion: Motion) => change({ motion }), [])
  const setLayout = useCallback((layout: Layout) => change({ layout }), [])
  const setShortcuts = useCallback((shortcuts: Shortcuts) => change({ shortcuts }), [])
  return { ...reading, setMotion, setLayout, setShortcuts }
}
