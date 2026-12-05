'use client'
/* eslint-disable @next/next/no-img-element -- portal screenshots, already sized */
import { useEffect, useRef, useState } from 'react'
import s from './mwm.module.css'

export type Screen = { src: string; caption: string }

/** Real portal screens as a slider: swipe, arrows, pips, and a calm auto-advance that stops once touched. */
export function ScreenSlider({ screens }: { screens: Screen[] }) {
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const [touched, setTouched] = useState(false)

  const go = (n: number) => {
    const el = track.current
    if (!el) return
    const i = (n + screens.length) % screens.length
    const child = el.children[i] as HTMLElement | undefined
    if (child) el.scrollTo({ left: Math.max(0, child.offsetLeft - el.offsetLeft - (el.clientWidth - child.clientWidth) / 2), behavior: 'smooth' })
    setAt(i)
  }

  useEffect(() => {
    if (touched) return
    const t = setInterval(() => go(at + 1), 4200)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, touched])

  const onScroll = () => {
    const el = track.current
    if (!el) return
    const mid = el.scrollLeft + el.clientWidth / 2
    let best = 0
    let dist = Infinity
    Array.from(el.children).forEach((c, i) => {
      const h = c as HTMLElement
      const d = Math.abs(h.offsetLeft - el.offsetLeft + h.clientWidth / 2 - mid)
      if (d < dist) { dist = d; best = i }
    })
    if (best !== at) setAt(best)
  }

  return (
    <div className={s.slider} onPointerDown={() => setTouched(true)}>
      <div className={s.slides} ref={track} onScroll={onScroll}>
        {screens.map((sc) => (
          <figure key={sc.src} className={s.slide}>
            <div className={s.frame}>
              <img src={sc.src} alt={sc.caption} loading="lazy" />
            </div>
            <figcaption className="muted" style={{ marginTop: 12, lineHeight: 1.5 }}>{sc.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className={s.controls}>
        <button type="button" className={s.arrow} aria-label="Previous screen" onClick={() => { setTouched(true); go(at - 1) }}>←</button>
        <button type="button" className={s.arrow} aria-label="Next screen" onClick={() => { setTouched(true); go(at + 1) }}>→</button>
        <div style={{ display: 'flex', gap: 8, marginLeft: 8 }}>
          {screens.map((sc, i) => (
            <button
              key={sc.src}
              type="button"
              aria-label={`Show screen ${i + 1}`}
              className={`${s.pip} ${i === at ? s.pipOn : ''}`}
              onClick={() => { setTouched(true); go(i) }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
