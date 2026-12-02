'use client'

/* The way out, as full slides. Each answer gets a print composed from traced
   pieces (scripts/trace-problem-art.sh): hands and red thread tangles, used as
   masks and filled with the theme's ink and thread colours. Hands drift in from
   the edges, the thread draws on after them, then everything sways slowly.
   Autoplays while on screen; pauses on hover/focus; swipeable. */

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'

type Answer = { title: string; line: string }

const DWELL = 8000
const DIR = '/booklet/problem/'

/* traced pieces and their native (viewBox) sizes */
const PIECES = {
  cradleL: { src: 'cradle-hand-l.svg', w: 232, h: 430, tone: 'hand' },
  cradleR: { src: 'cradle-hand-r.svg', w: 173, h: 459, tone: 'hand' },
  cradleStrings: { src: 'cradle-strings.svg', w: 578, h: 461, tone: 'thread' },
  fiveML: { src: 'five-hand-ml.svg', w: 217, h: 316, tone: 'hand' },
  fiveR: { src: 'five-hand-r.svg', w: 169, h: 600, tone: 'hand' },
  fiveB: { src: 'five-hand-b.svg', w: 547, h: 327, tone: 'hand' },
  fiveTR: { src: 'five-hand-tr.svg', w: 321, h: 270, tone: 'hand' },
  tangle0: { src: 'red-tangle-0.svg', w: 457, h: 506, tone: 'thread' },
  tangle1: { src: 'red-tangle-1.svg', w: 419, h: 514, tone: 'thread' },
  tangle2: { src: 'red-tangle-2.svg', w: 456, h: 468, tone: 'thread' },
  tangle3: { src: 'red-tangle-3.svg', w: 466, h: 522, tone: 'thread' },
  lineL: { src: 'line-hand-l.svg', w: 345, h: 206, tone: 'hand' },
  lineR: { src: 'line-hand-r.svg', w: 383, h: 399, tone: 'hand' },
  lineThread: { src: 'line-thread.svg', w: 736, h: 522, tone: 'thread' },
  flowHands: { src: 'flow-hands.svg', w: 1028, h: 640, tone: 'hand' },
  flowCloth: { src: 'flow-cloth.svg', w: 1067, h: 393, tone: 'thread' },
} as const
type PieceKey = keyof typeof PIECES

/* where a piece enters from */
const FROM = {
  l: [-70, 10], r: [70, 10], b: [0, 70], t: [0, -70], tr: [60, -60], tl: [-60, -60], none: [0, 0],
} as const

/* x/y = top-left of the piece in the scene, s = scale, r = rotation°,
   flip = mirror, d = entrance delay (s) */
type Place = {
  k: PieceKey; x: number; y: number; s?: number; r?: number; flip?: boolean
  from?: keyof typeof FROM; d?: number
  /* thread colour: default red, or one of the alternates in vessa-home.css */
  c?: 'indigo' | 'saffron' | 'teal'
}
/* group = one transform for the whole print, so hands and strings that were
   traced together stay locked together when re-posed */
type Scene = { w: number; h: number; place: Place[]; group?: { r?: number; s?: number; flip?: boolean } }

const SCENES: Scene[] = [
  // sold the way cloth is sold: the linocut hands hold up a loose length
  {
    w: 600, h: 460,
    place: [
      { k: 'cradleL', x: 70, y: 70, s: 0.9, r: -4, from: 'l' },
      { k: 'cradleR', x: 385, y: 56, s: 0.9, r: 4, from: 'r', d: 0.15 },
      { k: 'tangle1', x: 232, y: 100, s: 0.38, d: 0.9 },
    ],
  },
  // every hand on the record: the red-line drawing, traced as drawn: one hand
  // reaching down, one open palm, a single thread running through both
  {
    w: 776, h: 562,
    place: [
      { k: 'lineL', x: 20, y: 20, from: 'l' },
      { k: 'lineR', x: 373, y: 143, from: 'r', d: 0.15 },
      { k: 'lineThread', x: 20, y: 22, d: 0.9 },
    ],
  },
  // fair splits: the cat's cradle as printed
  {
    w: 640, h: 520,
    place: [
      { k: 'cradleL', x: 40, y: 50, s: 1, from: 'l' },
      { k: 'cradleR', x: 440, y: 30, s: 1, from: 'r', d: 0.15 },
      { k: 'cradleStrings', x: 40, y: 50, s: 1, d: 0.9 },
    ],
  },
  // provenance: the cloth-passing print, traced as printed: three arms rise
  // from below, and a length of teal cloth runs along their open hands
  {
    w: 1067, h: 760,
    place: [
      { k: 'flowCloth', x: 0, y: 35, d: 0.7, c: 'teal' },
      { k: 'flowHands', x: 0, y: 120, from: 'b' },
    ],
  },
  // support: the cradle tipped the other way, strung in saffron
  {
    w: 640, h: 520,
    group: { r: -9, s: 0.88 },
    place: [
      { k: 'cradleL', x: 40, y: 50, s: 1, from: 'l' },
      { k: 'cradleR', x: 440, y: 30, s: 1, from: 'r', d: 0.15 },
      { k: 'cradleStrings', x: 40, y: 50, s: 1, d: 0.9, c: 'saffron' },
    ],
  },
]

const pct = (v: number, of: number) => `${Math.round((v / of) * 10000) / 100}%`

function SceneArt({ scene, seed }: { scene: Scene; seed: number }) {
  const { w, h, group: g } = scene
  const groupStyle: CSSProperties = {
    position: 'absolute',
    inset: 0,
    transform: g ? `rotate(${g.r ?? 0}deg) scale(${(g.flip ? -1 : 1) * (g.s ?? 1)}, ${g.s ?? 1})` : undefined,
  }
  return (
    <div className="ps-trace" aria-hidden="true">
      <div className="ps-stage">
        <div className="ps-frame" style={{ '--ar': `${w} / ${h}` } as CSSProperties}>
          <div style={groupStyle}>
          {scene.place.map((pl, i) => {
            const pc = PIECES[pl.k]
            const s = pl.s ?? 1
            const [ex, ey] = FROM[pl.from ?? 'none']
            const n = seed * 3 + i
            const style = {
              left: pct(pl.x, w),
              top: pct(pl.y, h),
              width: pct(pc.w * s, w),
              height: pct(pc.h * s, h),
              '--r': `${pl.r ?? 0}deg`,
              '--f': pl.flip ? -1 : 1,
              '--ex': `${ex}px`,
              '--ey': `${ey}px`,
              '--d': `${pl.d ?? 0}s`,
              // slow idle sway, a little different per piece
              '--sd': `${6 + (n % 3)}s`,
              '--sx': `${n % 2 ? 3 : -3}px`,
              '--sy': `${n % 2 ? -4 : 3}px`,
              '--sr': `${n % 2 ? 1.2 : -1.2}deg`,
            } as CSSProperties
            const mask = { WebkitMaskImage: `url(${DIR}${pc.src})`, maskImage: `url(${DIR}${pc.src})` } as CSSProperties
            return (
              <span key={i} className={`ps-piece ps-piece--${pc.tone}${pl.c ? ` ps-c-${pl.c}` : ''}`} style={style}>
                <span className="ps-ink" style={mask} />
              </span>
            )
          })}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProblemSlides({ answers }: { answers: Answer[] }) {
  const n = answers.length
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const [reduced, setReduced] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const startX = useRef<number | null>(null)

  const go = useCallback((i: number) => setIdx(((i % n) + n) % n), [n])

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const playing = inView && !paused && !reduced && n > 1
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => go(idx + 1), DWELL)
    return () => clearTimeout(t)
  }, [playing, idx, go])

  if (!n) return null

  return (
    <div
      ref={root}
      className={playing ? 'ps' : 'ps is-paused'}
      role="region"
      aria-roledescription="carousel"
      aria-label="How Luna fixes it"
      style={{ '--ps-dwell': `${DWELL}ms` } as CSSProperties}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(idx + 1)
        if (e.key === 'ArrowLeft') go(idx - 1)
      }}
    >
      <svg className="ps-curve" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-20 470 C 220 300, 420 620, 640 420 S 1040 180, 1220 300" />
      </svg>

      <div
        className="ps-track"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current === null) return
          const dx = e.clientX - startX.current
          startX.current = null
          if (Math.abs(dx) > 48) go(idx + (dx < 0 ? 1 : -1))
        }}
      >
        {answers.map((a, i) => {
          const state = i === idx ? 'is-active' : i < idx ? 'is-before' : 'is-after'
          return (
            <article
              key={a.title}
              className={`ps-slide ${state}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={i !== idx}
              inert={i !== idx}
            >
              <div className="ps-copy">
                <h3>{a.title}</h3>
                <p>{a.line}</p>
              </div>
              <SceneArt scene={SCENES[i % SCENES.length]} seed={i} />
            </article>
          )
        })}
      </div>

      <div className="ps-controls">
        <button type="button" className="ps-arrow" aria-label="Previous" onClick={() => go(idx - 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className="ps-dots">
          {answers.map((a, i) => (
            <button
              key={a.title}
              type="button"
              className={i === idx ? 'ps-dot is-active' : i < idx ? 'ps-dot is-done' : 'ps-dot'}
              aria-label={a.title}
              aria-current={i === idx}
              onClick={() => go(i)}
            >
              <span key={i === idx ? `on-${idx}-${playing}` : 'off'} />
            </button>
          ))}
        </div>
        <button type="button" className="ps-arrow" aria-label="Next" onClick={() => go(idx + 1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  )
}
