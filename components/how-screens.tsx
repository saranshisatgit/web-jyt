'use client'

import '@/styles/how-screens.css'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { FeatureMock, MOCK_KINDS, type MockKind } from '@/components/feature-mocks'
import type { HomeContent } from '@/lib/home-content'

/**
 * "One system. Every surface." as real screens: three tabs that play on
 * their own (a progress bar fills under the active one; hover or a click
 * pauses), the surface's copy on the left, and its real screenshot in a
 * browser frame on the right, slowly scrolling, with a live mockup floating
 * over it. Each surface's `screenshot`, `address` and `mock` come from the
 * HowItWorks block.
 */
type How = HomeContent['how']

export function HowScreens({ how }: { how: How }) {
  const surfaces = how.surfaces ?? []
  const duration = (how as Record<string, any>).autoplayMs ?? 6500
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [seen, setSeen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // only start the clock once the section is on screen
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const running = seen && !paused && !reduced && surfaces.length > 1
  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setActive((i) => (i + 1) % surfaces.length), duration)
    return () => clearTimeout(t)
  }, [running, active, duration, surfaces.length])

  const s = surfaces[active]
  if (!s) return null
  const r = s as typeof s & Record<string, any>
  const mock = (MOCK_KINDS as string[]).includes(r.mock) ? (r.mock as MockKind) : null

  return (
    <div
      ref={ref}
      className="hs"
      style={{ '--hs-ms': `${duration}ms` } as CSSProperties}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="hs-tabs" role="tablist" aria-label="Surfaces">
        {surfaces.map((surf, i) => (
          <button
            key={surf.stage}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={`hs-tab${i === active ? ' is-active' : ''}${i === active && running ? ' is-running' : ''}`}
            onClick={() => {
              setActive(i)
              setPaused(true)
            }}
          >
            <span className="hs-tab-n">{String(i + 1).padStart(2, '0')}</span>
            <span className="hs-tab-label">{surf.stage}</span>
            <span className="hs-tab-title">{surf.title}</span>
            <span className="hs-tab-bar" key={`${active}-${running}`}>
              <span />
            </span>
          </button>
        ))}
      </div>

      <div className="hs-stage" key={active}>
        <div className="hs-copy">
          <h3>{s.title}</h3>
          <p>{s.blurb}</p>
          <ul>
            {s.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        </div>
        <div className="hs-frame">
          <div className="hs-chrome" aria-hidden>
            <i />
            <i />
            <i />
            <span className="hs-address">{r.address ?? s.stage}</span>
          </div>
          <div className="hs-screen">
            {r.screenshot ? <img src={r.screenshot} alt={`${s.stage}: ${s.title}`} /> : null}
          </div>
          {mock ? <FeatureMock kind={mock} className="hs-mock" /> : null}
        </div>
      </div>
    </div>
  )
}
