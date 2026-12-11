'use client'

import '@/styles/home-hero.css'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@medusajs/ui'
import { ArrowRight, ArrowUpRightMini } from '@medusajs/icons'
import { useWebsites } from '@/lib/marketing-data'
import type { HomeContent, JournalTeaser } from '@/lib/home-content'

/**
 * SPLIT HERO — a full-height video card on the left that tells the story in
 * three steps (design → add material → get it produced), lighting each step
 * as the clip plays through it; a grid of cards on the right (latest Journal
 * post, a stat, a feature, the stores already live). Everything it says is
 * the Hero block's content; the video comes from the media library
 * (/api/hero-media), the journal card from the Journal, the store card from
 * the live websites.
 */

type Hero = HomeContent['hero']
type HeroCard = Hero['cards'][number]
type HeroVideo = { url: string; mime_type?: string; alt: string; credit: string | null }

function useHeroVideos() {
  return useQuery<{ videos: HeroVideo[] }>({
    queryKey: ['hero-media'],
    queryFn: async () => {
      const res = await fetch('/api/hero-media')
      if (!res.ok) return { videos: [] }
      return res.json()
    },
    staleTime: 60_000,
  })
}

// iPhone .mov files often will not play in Chrome/Firefox: prefer mp4/webm.
const PLAYABLE = /(mp4|m4v|webm)$/i
const sourceType = (v: HeroVideo) => (v.mime_type || 'video/mp4').replace(/video\/(x-)?m4v$/i, 'video/mp4')

export function HomeHero({ hero, journal, cardPhotos = [] }: { hero: Hero; journal: JournalTeaser | null; cardPhotos?: string[] }) {
  const steps = hero.steps ?? []
  const words = hero.headline?.words?.length ? hero.headline.words : ['garment']

  // video — the media library's hero album, playable formats first
  const { data } = useHeroVideos()
  const all = data?.videos ?? []
  const videos = [...all.filter((v) => PLAYABLE.test(v.mime_type || v.url)), ...all.filter((v) => !PLAYABLE.test(v.mime_type || v.url))]
  const [idx, setIdx] = useState(0)
  useEffect(() => setIdx(0), [videos.length])
  const current = videos[Math.min(idx, videos.length - 1)]
  const videoRef = useRef<HTMLVideoElement>(null)
  const [videoOk, setVideoOk] = useState(true)

  // the lit step: follows the clip's progress; on a timer when there is no clip
  const [step, setStep] = useState(0)
  const playing = !!current && videoOk
  useEffect(() => {
    if (playing || steps.length < 2) return
    const t = setInterval(() => setStep((s) => (s + 1) % steps.length), 3200)
    return () => clearInterval(t)
  }, [playing, steps.length])
  const onTime = () => {
    const v = videoRef.current
    if (!v || !v.duration || !isFinite(v.duration) || !steps.length) return
    setStep(Math.min(steps.length - 1, Math.floor((v.currentTime / v.duration) * steps.length)))
  }

  // rotating headline word
  const [wordIdx, setWordIdx] = useState(0)
  useEffect(() => {
    if (words.length < 2) return
    const t = setInterval(() => setWordIdx((i) => (i + 1) % words.length), 2200)
    return () => clearInterval(t)
  }, [words.length])

  return (
    <section className="hh" aria-label="Introduction">
      <div className="hh-grid">
        {/* the story card */}
        <div className={`hh-stage${playing ? ' has-video' : ''}`}>
          {current && videoOk ? (
            <video
              key={current.url}
              ref={videoRef}
              className="hh-video"
              autoPlay
              muted
              playsInline
              loop={videos.length === 1}
              poster={hero.poster || undefined}
              onTimeUpdate={onTime}
              onEnded={() => videos.length > 1 && setIdx((i) => (i + 1) % videos.length)}
              onError={() => setVideoOk(false)}
              aria-hidden
            >
              <source src={current.url} type={sourceType(current)} onError={() => setVideoOk(false)} />
            </video>
          ) : hero.poster ? (
            <img className="hh-video" src={hero.poster} alt="" aria-hidden />
          ) : null}
          <div className="hh-scrim" aria-hidden />

          <div className="hh-copy">
            <span className="hh-pill">
              <span className="live" aria-hidden />
              {hero.pill}
            </span>
            <h1 className="hh-title">
              {hero.headline?.lead ?? 'Design the next'}
              <span className="hh-words" aria-hidden="true">
                {words.map((w, i) => (
                  <span key={w} className={i === wordIdx ? 'hh-word is-active' : 'hh-word'}>
                    {w}
                  </span>
                ))}
              </span>
              <span className="hh-tail">{hero.headline?.tail ?? 'and sell everywhere.'}</span>
              <span className="vh-sr">
                {hero.headline?.lead} {words.join(', ')} {hero.headline?.tail}
              </span>
            </h1>

            {steps.length > 0 && (
              <ol className="hh-steps">
                {steps.map((s, i) => (
                  <li key={s.label} className={i === step ? 'is-active' : i < step ? 'is-done' : undefined} aria-current={i === step ? 'step' : undefined}>
                    <span className="hh-step-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="hh-step-label">{s.label}</span>
                    <span className="hh-step-text">{s.text}</span>
                  </li>
                ))}
              </ol>
            )}

            <div className="hh-cta">
              <Button asChild variant="primary" size="large">
                <Link href={hero.ctaPrimary.href}>{hero.ctaPrimary.label}</Link>
              </Button>
              <Button asChild variant="secondary" size="large">
                <Link href={hero.ctaSecondary.href}>
                  {hero.ctaSecondary.label}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
            <p className="hh-note">{hero.note}</p>
          </div>
        </div>

        {/* the cards */}
        <div className="hh-cards">
          {(hero.cards ?? []).map((card, i) => {
            // a card's own `image` wins; otherwise the next photo from the album
            const own = (card as Record<string, any>).photo as string | undefined
            const photo = own || cardPhotos[i % Math.max(cardPhotos.length, 1)]
            return (
              <HeroCardView key={`${card.kind}-${i}`} card={card} journal={journal} photo={photo} opacity={hero.cardPhotos?.opacity} />
            )
          })}
        </div>
      </div>
    </section>
  )
}

/** The faded photo behind a card's text. */
function CardPhoto({ src, opacity }: { src?: string; opacity?: number }) {
  if (!src) return null
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      loading="lazy"
      className="hh-card-photo"
      style={opacity != null ? ({ '--hh-photo-opacity': opacity } as CSSProperties) : undefined}
    />
  )
}

function HeroCardView({ card, journal, photo, opacity }: { card: HeroCard; journal: JournalTeaser | null; photo?: string; opacity?: number }) {
  const c = card as HeroCard & Record<string, any>
  const bg = <CardPhoto src={photo} opacity={opacity} />
  switch (card.kind) {
    case 'journal': {
      const href = journal?.href ?? c.href ?? '/blog'
      return (
        <Link href={href} className={`hh-card hh-journal${journal?.image ? ' has-image' : ''}`}>
          {journal?.image ? <img src={journal.image} alt="" className="hh-card-bg" /> : bg}
          <span className="hh-eyebrow">{journal?.category ?? c.eyebrow}</span>
          <span className="hh-card-title">{journal?.title ?? c.title}</span>
          <span className="hh-more">
            Read in the Journal <ArrowUpRightMini />
          </span>
        </Link>
      )
    }
    case 'stat':
      return (
        <div className="hh-card hh-stat">
          {bg}
          <span className="hh-stat-value">{c.value}</span>
          <span className="hh-stat-label">{c.label}</span>
          {c.caption ? <span className="hh-stat-caption">{c.caption}</span> : null}
        </div>
      )
    case 'feature':
      return (
        <Link href={c.href ?? '#'} className="hh-card hh-feature">
          {bg}
          <span className="hh-feature-copy">
            <span className="hh-eyebrow">{c.eyebrow}</span>
            <span className="hh-card-title">{c.title}</span>
            {c.body ? <span className="hh-card-body">{c.body}</span> : null}
          </span>
          {c.image ? <img src={c.image} alt="" className="hh-feature-img" /> : null}
        </Link>
      )
    case 'store':
      return <StoreCard card={c} bg={bg} />
    default:
      return null
  }
}

/** The stores already live on Luna, scrolling past. */
function StoreCard({ card, bg }: { card: Record<string, any>; bg: ReactNode }) {
  const { data } = useWebsites()
  const sites = (data?.websites ?? []).filter((w) => !/\.(test|local|localhost)$/i.test(w.domain))
  return (
    <Link href={card.href ?? '#ateliers'} className={`hh-card hh-store${sites.length ? '' : ' is-empty'}`}>
      {bg}
      <span className="hh-eyebrow">{card.eyebrow}</span>
      <span className="hh-card-title">{card.title}</span>
      <span className="hh-marquee" aria-hidden={sites.length === 0}>
        <span className="hh-marquee-track">
          {[...sites, ...sites].map((w, i) => (
            <span className="hh-site" key={`${w.id}-${i}`}>
              {w.favicon_url ? <img src={w.favicon_url} alt="" /> : <span className="hh-site-dot" />}
              {w.name}
            </span>
          ))}
        </span>
      </span>
    </Link>
  )
}
