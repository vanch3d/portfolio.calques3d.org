import { useSyncExternalStore } from 'react'

/**
 * Whether the home page has scrolled far enough to reveal the fixed site bar (30% of the hero).
 * One module-level value, written by useHomepageScroll and read by SiteNavBar, so the two never need to
 * find each other's DOM element: the bar can be re-created (route changes swap fixed and in-flow
 * placement) without losing the link.
 */
let revealed = false
const listeners = new Set<() => void>()

export function setNavRevealed(next: boolean): void {
  if (next === revealed) return
  revealed = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useNavRevealed(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => revealed,
    () => false
  )
}
