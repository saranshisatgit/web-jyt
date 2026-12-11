'use client'

/* The "handoff" print, traced (scripts/trace-art.sh → public/booklet/handoff):
   a hand reaching down, an open palm below, one thread between them and a bead
   that travels down it. The pieces are CSS masks filled with theme colours, so
   the same art works on paper and on the dark band.

   Used three ways:
     <HandoffArt variant="full" />    both hands, thread, bead (features band)
     <HandoffArt variant="receive" /> the open palm catching the bead (capture)
     <ThreadDrop />                   just the thread and bead: a connector that
                                      drops from one section into the next
     <ThreadRow points={4} />         a thread across a row, a bead per item

   Everything starts when it scrolls into view and is still with reduced motion. */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'

const DIR = '/booklet/handoff/'

function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [seen])
  return [ref, seen] as const
}

const pct = (v: number, of: number) => `${Math.round((v / of) * 10000) / 100}%`

/* pieces in scene units; boxes come from trace-art.sh's box=/size= output,
   moved so the two hands sit closer than in the tall original */
const TOP = { src: 'hand-top.svg', x: 24, y: 20, w: 852, h: 415 }
const BOTTOM = { src: 'hand-bottom.svg', x: 147, y: 545, w: 818, h: 442 }
const THREAD_X = 490
const PALM_Y = 771

type Variant = 'full' | 'receive'

const SCENE: Record<Variant, { w: number; y0: number; h: number }> = {
  full: { w: 1000, y0: 0, h: 1000 },
  receive: { w: 1000, y0: 380, h: 620 },
}

function Piece({ p, y0, w, h, from }: { p: typeof TOP; y0: number; w: number; h: number; from: 'top' | 'bottom' }) {
  const mask = `url(${DIR}${p.src})`
  return (
    <span
      className={`ta-hand ta-hand--${from}`}
      style={{ left: pct(p.x, w), top: pct(p.y - y0, h), width: pct(p.w, w), height: pct(p.h, h) }}
    >
      <span className="ta-ink" style={{ WebkitMaskImage: mask, maskImage: mask } as CSSProperties} />
    </span>
  )
}

/* --ta-p: how far the art has travelled through the viewport (0 entering at
   the bottom, 1 leaving at the top), for the scroll parallax. rAF-throttled,
   only while on screen, never under reduced motion. */
function useScrollProgress(ref: RefObject<HTMLElement | null>, on: boolean) {
  useEffect(() => {
    const el = ref.current
    if (!el || !on || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let visible = false
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight || 1
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))
      el.style.setProperty('--ta-p', p.toFixed(3))
    }
    const onScroll = () => {
      if (visible && !frame) frame = requestAnimationFrame(update)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) onScroll()
    })
    io.observe(el)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [ref, on])
}

export function HandoffArt({ variant = 'full', className = '' }: { variant?: Variant; className?: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  const { w, y0, h } = SCENE[variant]
  const top = variant === 'full'
  useScrollProgress(ref, top)
  return (
    <div
      ref={ref}
      className={`ta ta--${variant}${seen ? ' is-seen' : ''} ${className}`}
      style={{ aspectRatio: `${w} / ${h}` }}
      aria-hidden="true"
    >
      {/* thread: behind the top hand, in front of the palm, ends in the palm */}
      <span
        className="ta-thread"
        style={{ left: pct(THREAD_X, w), top: 0, height: pct(PALM_Y - y0, h) }}
      />
      {top && <Piece p={TOP} y0={y0} w={w} h={h} from="top" />}
      <Piece p={BOTTOM} y0={y0} w={w} h={h} from="bottom" />
      {/* the bead rides the thread, from under the top hand down into the palm */}
      <span
        className="ta-bead"
        style={
          {
            left: pct(THREAD_X, w),
            '--b0': pct(top ? 470 - y0 : 0, h),
            '--b1': pct(PALM_Y - 60 - y0, h),
          } as CSSProperties
        }
      />
      {/* the catch: a ring that opens out of the palm as the bead lands */}
      {top && <span className="ta-catch" style={{ left: pct(THREAD_X, w), top: pct(PALM_Y - 60 - y0, h) }} />}
    </div>
  )
}

/* a thread dropping out of the section above into this one, bead riding it */
export function ThreadDrop({ className = '' }: { className?: string }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  return (
    <div ref={ref} className={`ta-drop${seen ? ' is-seen' : ''} ${className}`} aria-hidden="true">
      <span className="ta-drop-line" />
      <span className="ta-drop-bead" />
    </div>
  )
}

/* a thread run across a row of items, one bead (point) per item */
export function ThreadRow({ points, children }: { points: number; children: ReactNode }) {
  const [ref, seen] = useSeen<HTMLDivElement>()
  return (
    <div ref={ref} className={`ta-row${seen ? ' is-seen' : ''}`}>
      <div className="ta-row-thread" aria-hidden="true">
        <span className="ta-row-line" />
        {Array.from({ length: points }, (_, i) => (
          <span
            key={i}
            className="ta-row-bead"
            style={{ left: `${((i + 0.5) / points) * 100}%`, '--i': i } as CSSProperties}
          />
        ))}
      </div>
      {children}
    </div>
  )
}
