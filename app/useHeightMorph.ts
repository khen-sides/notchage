import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

const RADIUS = 'round 0 0 22px 22px'
const DURATION = 529 // the settle time of --spring-settle in notch-ui.css

// The open notch springs between heights (main to Settings, a session arriving, the focus bar) instead of jumping.
// The box takes its new height at once; a clip-path animation reveals the extra space, or, when shrinking, the box
// is held at its old height for a moment while the clip folds the bottom up to the new edge.
//
// A click that opens a shorter screen (Settings from the footer) does not shrink it at all: the notch keeps its
// size until it closes, so it never slips out from under the pointer that clicked and closes on its own.
export function useHeightMorph(ref: RefObject<HTMLDivElement | null>, open: boolean, view: string) {
  const last = useRef(0)
  const morph = useRef<Animation | null>(null)
  const floor = useRef(0)
  const lastView = useRef(view)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (!open) {
      // Closing has its own spring in CSS; a running morph would hold the clip-path against it.
      morph.current?.cancel()
      floor.current = 0
      el.style.minHeight = ''
      last.current = el.offsetHeight
      lastView.current = view
      return
    }
    const holding = el.style.minHeight
    el.style.minHeight = ''
    const natural = el.offsetHeight
    if (view !== lastView.current && natural < last.current) floor.current = Math.max(floor.current, last.current)
    lastView.current = view
    const height = Math.max(natural, floor.current)
    if (height > natural) el.style.minHeight = `${height}px`
    const from = last.current
    last.current = height
    if (height === from) {
      if (holding) el.style.minHeight = holding
      return
    }
    morph.current?.cancel()
    if (!from || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const easing = getComputedStyle(el).getPropertyValue('--spring-settle').trim() || 'ease-out'
    if (height > from) {
      morph.current = el.animate({ clipPath: [`inset(0 0 ${height - from}px 0 ${RADIUS})`, `inset(0 0 0 0 ${RADIUS})`] }, { duration: DURATION, easing })
      return
    }
    el.style.minHeight = `${from}px`
    const shrink = el.animate({ clipPath: [`inset(0 0 0 0 ${RADIUS})`, `inset(0 0 ${from - height}px 0 ${RADIUS})`] }, { duration: DURATION, easing, fill: 'forwards' })
    shrink.onfinish = () => {
      el.style.minHeight = floor.current ? `${floor.current}px` : ''
      shrink.cancel()
    }
    morph.current = shrink
  })
}
