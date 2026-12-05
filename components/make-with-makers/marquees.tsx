/* eslint-disable @next/next/no-img-element -- media from our backend, already sized */
import s from './mwm.module.css'

/** A line of moving text. The phrases are doubled so the loop is seamless. */
export function TextMarquee({ phrases }: { phrases: string[] }) {
  const items = [...phrases, ...phrases]
  return (
    <div className={s.marquee} aria-label={phrases.join('. ')}>
      <div className={`${s.track} ${s.slow}`} aria-hidden>
        {items.map((p, i) => (
          <span key={i} className={s.phrase}>
            {p} <span className={s.dot}>✳</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/** A strip of real work from our media library, drifting the other way. */
export function MediaMarquee({ images }: { images: { url: string; alt: string }[] }) {
  if (!images.length) return null
  const items = [...images, ...images]
  return (
    <div className={s.marquee} style={{ border: 0, padding: '8px 0' }}>
      <div className={s.media}>
        {items.map((m, i) => (
          <img key={i} src={m.url} alt={i < images.length ? m.alt : ''} loading="lazy" />
        ))}
      </div>
    </div>
  )
}
