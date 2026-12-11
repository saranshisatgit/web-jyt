'use client'

import '@/styles/trace-stories.css'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRightMini } from '@medusajs/icons'

/**
 * "Traced end to end" as real pieces: each card is a product photo with its
 * production story laid over it (who made it, where the material came from,
 * steps logged). The rows tick in when the card scrolls into view. Content
 * comes from the Trace block's `stories` (taken from the public
 * /store/custom/designs/:id/production-story endpoint).
 */
export type TraceStory = {
  title: string
  photo?: string
  href?: string
  line?: string
  rows: [string, string][]
}

function StoryCard({ story, label, okLabel, i }: { story: TraceStory; label: string; okLabel: string; i: number }) {
  const ref = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.3 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const body = (
    <>
      <div className="ts-photo">
        {story.photo ? <img src={story.photo} alt={story.title} loading="lazy" /> : null}
        <span className="ts-n">{String(i + 1).padStart(2, '0')}</span>
      </div>
      <div className="ts-passport">
        <div className="ts-head">
          <span className="ts-label">{label}</span>
          <span className="ts-ok">{okLabel}</span>
        </div>
        <h3>{story.title}</h3>
        {story.line ? <p>{story.line}</p> : null}
        <dl>
          {story.rows.map(([k, v], r) => (
            <div className="ts-row" key={k} style={{ transitionDelay: `${0.25 + r * 0.14}s` }}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {story.href ? (
          <span className="ts-link">
            See the piece <ArrowUpRightMini aria-hidden />
          </span>
        ) : null}
      </div>
    </>
  )

  return story.href ? (
    <a ref={ref as React.RefObject<HTMLAnchorElement>} className={`ts-card${seen ? ' is-seen' : ''}`} href={story.href} target="_blank" rel="noopener">
      {body}
    </a>
  ) : (
    <article ref={ref} className={`ts-card${seen ? ' is-seen' : ''}`}>
      {body}
    </article>
  )
}

export function TraceStories({
  stories,
  label = 'Production story',
  okLabel = '✓ Traced',
}: {
  stories: TraceStory[]
  label?: string
  okLabel?: string
}) {
  return (
    <div className="ts">
      {stories.map((s, i) => (
        <StoryCard key={s.title} story={s} label={label} okLabel={okLabel} i={i} />
      ))}
    </div>
  )
}
