/* eslint-disable @next/next/no-img-element -- decorative static SVGs */
import s from './mwm.module.css'

/**
 * Moving line art behind a section: coloured threads that draw and undraw
 * themselves, and two of our own booklet hands drifting slowly. Original to
 * JYT (the hands are the House of Hands booklet drawings). Decorative only,
 * and still under prefers-reduced-motion. `around` keeps the centre clear (for
 * a centred slider) instead of the left, reading side.
 */
const THREADS = [
  { d: 'M-40 180 C 180 40, 360 320, 560 160 S 900 40, 1080 220 S 1320 380, 1500 200', c: '#e4573d' },
  { d: 'M-60 520 C 160 380, 300 640, 520 520 S 820 300, 1000 460 S 1300 700, 1520 520', c: '#3f5bb5' },
  { d: 'M120 -40 C 220 160, 80 300, 260 420 S 520 620, 420 860', c: '#e08ab0' },
  { d: 'M1180 -40 C 1060 140, 1260 260, 1120 420 S 980 660, 1160 880', c: '#e3b23c' },
  { d: 'M300 760 C 460 640, 640 800, 760 680 C 860 580, 820 480, 720 500 C 620 520, 640 640, 760 640', c: '#1f2a44' },
  { d: 'M820 120 C 900 60, 1000 100, 980 180 C 960 260, 860 240, 880 180 C 900 120, 1000 140, 1060 200', c: '#2f7d78' },
]

export function Threads({ around = false }: { around?: boolean }) {
  return (
    <div className={around ? `${s.threads} ${s.threadsFull}` : s.threads} aria-hidden>
      <svg className={s.lines} viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice">
        {THREADS.map((t) => (
          <path key={t.d} className={s.thread} d={t.d} stroke={t.c} />
        ))}
      </svg>
      <img className={`${s.hand} ${s.handA}`} src="/booklet/handoff/hand-top.svg" alt="" />
      <img className={`${s.hand} ${s.handB}`} src="/booklet/handoff/hand-bottom.svg" alt="" />
    </div>
  )
}
