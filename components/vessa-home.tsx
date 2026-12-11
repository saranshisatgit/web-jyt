'use client'

// The page styles travel WITH the component — any route that renders
// VessaHome (home + /vessa) gets them, not just the page that first
// imported it.
import '@/styles/vessa-home.css'

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@medusajs/ui'
import {
  ArrowRight,
  TriangleRightMini,
  CheckCircleMiniSolid,
} from '@medusajs/icons'
import { VessaNavbar, type VessaNavItem } from '@/components/vessa-navbar'
import { MobileNavDrawer, type NavTreeItem } from '@/components/mobile-nav-drawer'
import { ProblemPains } from '@/components/problem-pains'
import { ProblemSlides } from '@/components/problem-slides'
import { AteliersStrip } from '@/components/ateliers-strip'
import { HandoffArt, ThreadDrop } from '@/components/thread-art'
import { HomeHero } from '@/components/home-hero'
import { ProblemBands, ProblemCards } from '@/components/problem-cards'
import { FeaturesPanels } from '@/components/features-panels'
import { HowScreens } from '@/components/how-screens'
import { TraceStories, type TraceStory } from '@/components/trace-stories'
import { BrandStores, type BrandStore } from '@/components/brand-stores'
import type { HomeContent, JournalTeaser } from '@/lib/home-content'

/**
 * VESSA-STYLE HOME — a clean SaaS landing layout applied to the brand
 * content. Buttons are real Medusa UI <Button> (primary/secondary) and glyphs
 * come from @medusajs/icons. Layout, hairlines and the pixelated dither live
 * in styles/vessa-home.css (scoped under `.vh`). ALL section content —
 * hero, trace, how, bento, brands, pricing, capture, faq, plate, journey,
 * both mega menus and the pixelation imagery — is data from
 * the backend blocks of the jaalyantra.com home page, read on the server by
 * lib/home-content.ts (data/home-blocks.json is the per-section fallback)
 * and passed in as `content`.
 */

type HeroVideo = { url: string; mime_type?: string; width?: number; height?: number; alt: string; credit: string | null }
type HeroMediaResponse = { videos: HeroVideo[] }

function useHeroVideos() {
  return useQuery<HeroMediaResponse>({
    queryKey: ['hero-media'],
    queryFn: async () => {
      const res = await fetch('/api/hero-media')
      if (!res.ok) return { videos: [] }
      return (await res.json()) as HeroMediaResponse
    },
    staleTime: 60_000,
  })
}

// Hero headline: "Design the next" + a word that cycles beneath it + "and sell."
const HERO_WORDS = ['garment', 'fabric', 'dream', 'fashion', 'handloom']

// The header's main action: sign up on the partner portal.
const SIGNUP_HREF = 'https://partner.jaalyantra.com/register'

type CaptureState = 'idle' | 'sending' | 'done' | 'error'

/** Waitlist email capture. Posts to /api/waitlist (backend form `waitlist`). */
function CaptureForm({ CAPTURE }: { CAPTURE: HomeContent['capture'] }) {
  const [state, setState] = useState<CaptureState>('idle')
  const [error, setError] = useState('')

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get('email') || '').trim()
    setState('sending')
    setError('')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, mode: 'consumer' }),
      })
      if (!res.ok) throw new Error(res.status === 400 ? 'Please check the email address.' : 'Could not save that right now. Please try again.')
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save that right now. Please try again.')
      setState('error')
    }
  }

  if (state === 'done') {
    return <p className="capture-done center" role="status">You are on the list. We will write when your fitting is ready.</p>
  }

  return (
    <>
      <form className="capture-form" onSubmit={onSubmit}>
        <input type="email" name="email" placeholder={CAPTURE.placeholder} required aria-label="Email" />
        <Button type="submit" variant="primary" isLoading={state === 'sending'}>{CAPTURE.submitLabel}</Button>
      </form>
      {state === 'error' ? <p className="capture-error center" role="alert">{error}</p> : null}
      <p className="capture-note center">{CAPTURE.note}</p>
    </>
  )
}


// /vessa navbar CTAs live in the shared VessaNavbar's right slot.

export function VessaHome({
  content: homeBlocks,
  journal = null,
  cardPhotos = [],
  problemPhotos = [],
  featuresPhotos = [],
}: {
  content: HomeContent
  journal?: JournalTeaser | null
  cardPhotos?: string[]
  problemPhotos?: string[]
  featuresPhotos?: string[]
}) {
  // Section content — from the CMS blocks, or the JSON fallback per section.
  const HERO = homeBlocks.hero
  // 'split' = the video story card + cards (components/home-hero.tsx);
  // anything else keeps the full-bleed video hero below.
  const SPLIT_HERO = HERO.layout === 'split'
  const PROBLEM = homeBlocks.problem
  // Problem headline: "Your store sells" + a word that cycles in place.
  const PROBLEM_WORDS: string[] = PROBLEM.titleWords ?? ['cloth.']
  const TRACE_BLOCK = homeBlocks.trace
  const TRACE = TRACE_BLOCK.items
  const HOW = homeBlocks.how
  const SURFACES = HOW.surfaces
  const FEATURES = homeBlocks.features
  const BRANDS_BLOCK = homeBlocks.brands
  const BRANDS = BRANDS_BLOCK.testimonials
  const PRICING = homeBlocks.pricing
  const CAPTURE = homeBlocks.capture
  const FAQ_BLOCK = homeBlocks.faq
  const FAQS = FAQ_BLOCK.items
  // Newer, optional block fields (layout switches, extra rows) read loosely.
  const BRANDS_X = BRANDS_BLOCK as Record<string, any>
  const PRICING_X = PRICING as Record<string, any>
  const CAPTURE_X = CAPTURE as Record<string, any>
  const FAQ_X = FAQ_BLOCK as Record<string, any>
  const PLATE = homeBlocks.plate

  const [active, setActive] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)

  // navbar items for the home landing — Solutions scrolls to the how-it-works
  // section and opens the mega menu; Compare / Journal / About route to
  // their real pages, with About opening its own mega menu.
  const navItems: VessaNavItem[] = [
    { href: '#how', label: 'Solutions', mega: 'solutions' },
    { href: '/compare', label: 'Compare' },
    { href: '/blog', label: 'Journal' },
    { href: '/about', label: 'About', mega: 'about' },
  ]

  // Mobile drawer tree — same entries with the mega-menu pages nested
  // under Solutions / About, plus Sign in (hidden from the bar on phones).
  const mobileItems: NavTreeItem[] = [
    {
      href: '#how',
      label: 'Solutions',
      children: homeBlocks.megaMenu.map((m) => ({ href: m.href, label: m.title })),
    },
    { href: '/compare', label: 'Compare' },
    { href: '/blog', label: 'Journal' },
    {
      href: '/about',
      label: 'About',
      children: homeBlocks.aboutMenu.map((m) => ({ href: m.href, label: m.title })),
    },
    { href: '/login', label: 'Sign in' },
  ]

  // Hero video (same /api/hero-media feed the current home page plays).
  const { data: heroMedia } = useHeroVideos()
  const videos = heroMedia?.videos ?? []
  const hasVideo = videos.length > 0
  const videoRef = useRef<HTMLVideoElement>(null)
  const [idx, setIdx] = useState(0)
  useEffect(() => setIdx(0), [videos.length])
  const current = videos[Math.min(idx, videos.length - 1)]
  const onEnded = () => {
    if (videos.length > 1) setIdx((i) => (i + 1) % videos.length)
  }
  const sourceType = (current?.mime_type || 'video/mp4').replace(/video\/(x-)?m4v$/i, 'video/mp4')

  // Rotating hero word — garments → fabric → dreams → fashion → handloom.
  const [wordIdx, setWordIdx] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setWordIdx((i) => (i + 1) % HERO_WORDS.length), 2200)
    return () => clearInterval(t)
  }, [])

  // Rotating problem word — cloth → artisan fabric → garments → shawls.
  const [problemIdx, setProblemIdx] = useState(0)
  useEffect(() => {
    if (PROBLEM_WORDS.length < 2) return
    const t = setInterval(() => setProblemIdx((i) => (i + 1) % PROBLEM_WORDS.length), 2400)
    return () => clearInterval(t)
  }, [PROBLEM_WORDS.length])

  // pixelated dither texture, injected once (client-only)
  useEffect(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const ctx = c.getContext('2d')
    if (ctx) {
      const img = ctx.createImageData(64, 64)
      for (let i = 0; i < img.data.length; i += 4) {
        const v = (Math.random() * 255) | 0
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v
        img.data[i + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
      document.documentElement.style.setProperty('--vh-dither', `url(${c.toDataURL()})`)
    }
  }, [])

  const s = SURFACES[active]

  return (
    <div className={hasVideo && !SPLIT_HERO ? 'vh is-video-hero' : 'vh'}>
      <div className="top-glow" aria-hidden />

      {/* header — the shared vessa chrome (bar + Solutions mega menu) */}
      <VessaNavbar
        items={navItems}
        right={
          <>
            <Button asChild variant="transparent" size="small" className="vc-hide-mobile">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild variant="primary" size="small">
              <Link href={SIGNUP_HREF}>Sign up</Link>
            </Button>
            <button
              type="button"
              className={menuOpen ? 'kt-hamburger is-open' : 'kt-hamburger'}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="kt-mobile-drawer"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </>
        }
      />
      <MobileNavDrawer open={menuOpen} onClose={() => setMenuOpen(false)} items={mobileItems} />

      <div className="vh-main">
        {/* hero */}
        {SPLIT_HERO ? (
          <HomeHero hero={HERO} journal={journal} cardPhotos={cardPhotos} />
        ) : (
        <section className={`hero${hasVideo ? ' has-video' : ''}`}>
          {hasVideo && current && (
            <>
              <video
                key={current.url}
                ref={videoRef}
                className="vh-hero-video"
                autoPlay
                muted
                playsInline
                loop={videos.length === 1}
                onEnded={onEnded}
                poster=""
                aria-hidden
              >
                <source src={current.url} type={sourceType} />
              </video>
              <div className="vh-hero-scrim" aria-hidden />
            </>
          )}
          <div className="wrap">
            <div className="hero-copy">
              <span className="hero-pill">
                <span className="live" aria-hidden />
                {HERO.pill}
              </span>
              <h1 className="hero-title">
                Design the next
                <span className="hero-words" aria-hidden="true">
                  {HERO_WORDS.map((word, i) => (
                    <span key={word} className={i === wordIdx ? 'hero-word is-active' : 'hero-word'}>
                      {word}
                    </span>
                  ))}
                </span>
                <span className="hero-tail">and sell everywhere.</span>
                <span className="vh-sr">Design the next garment, fabric, dream, fashion and handloom — and sell everywhere.</span>
              </h1>
              <div className="hero-cta">
                <Button asChild variant="primary" size="large">
                  <Link href={HERO.ctaPrimary.href}>{HERO.ctaPrimary.label}</Link>
                </Button>
                <Button asChild variant="secondary" size="large">
                  <Link href={HERO.ctaSecondary.href}>
                    {HERO.ctaSecondary.label}
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
              <p className="hero-note">{HERO.note}</p>
              <div className="hero-proof">
                {HERO.proof.map((p) => (
                  <span className="pill" key={p.value}>
                    <b>{p.value}</b> {p.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
        )}

        {/* the problem: the pains, asked big, then the way out */}
        <section className="section wrap hairline problem" id="problem">
          {/* faint warp and weft, drifting; a shuttle of light passes across */}
          <div className="problem-weave" aria-hidden />
          <div className="eyebrow">{PROBLEM.eyebrow}</div>
          <h2 className="problem-title">
            <span aria-hidden="true">
              {PROBLEM.title}{' '}
              <span className="problem-words">
                {PROBLEM_WORDS.map((word, i) => (
                  <span key={word} className={i === problemIdx ? 'problem-word is-active' : 'problem-word'}>
                    {word}
                  </span>
                ))}
              </span>
            </span>
            <span className="vh-sr">{`${PROBLEM.title} ${PROBLEM_WORDS[0]}`}</span>{' '}
            <span className="problem-twist">{PROBLEM.titleTwist}</span>
          </h2>
          {PROBLEM.layout === 'cards' || PROBLEM.layout === 'bands' ? (
            <>
              {/* simple layouts: the turn as a lead, then pain → answer
                  cards in a grid, or one band each */}
              <p className="lead problem-lead">{PROBLEM.turn}</p>
              {PROBLEM.layout === 'bands' ? (
                <ProblemBands problem={PROBLEM} photos={problemPhotos} />
              ) : (
                <ProblemCards problem={PROBLEM} photos={problemPhotos} />
              )}
            </>
          ) : (
            <>
              <ProblemPains pains={PROBLEM.pains} exampleLabel={PROBLEM.exampleLabel} />

              <div className="problem-turn">
                <div className="eyebrow">{PROBLEM.turnEyebrow}</div>
                <p className="problem-turn-line">{PROBLEM.turn}</p>
              </div>

              <ProblemSlides answers={PROBLEM.answers} />
            </>
          )}
          <p className="problem-close">{PROBLEM.close}</p>
        </section>

        {/* the live partner stores, by domain, right after the problem */}
        <AteliersStrip label={FEATURES.ateliersLabel} />

        {/* features: the four headline features, then make (textiles) and sell (store) */}
        {/* the night band: dark in both themes; the handoff print, a thread
            dropping in from above, and a thread strung through the cards */}
        <section className="section wrap features is-night" id="features">
          <ThreadDrop />
          <div className="sec-head features-head">
            <div className="eyebrow">{FEATURES.eyebrow}</div>
            <h2 className="h2 features-title">{FEATURES.title}</h2>
            <p className="lead">{FEATURES.lead}</p>
          </div>
          {FEATURES.layout === 'panels' ? (
            <>
              {/* the handoff print between the heading and the panels: the thread
                  dropping in from the top runs down into the open palm */}
              <HandoffArt className="fp-handoff" />
              <FeaturesPanels features={FEATURES} photos={featuresPhotos} />
            </>
          ) : (
            <>
          {/* the handoff print in the centre, the four cards around it, each
              tied to it by a short thread; the line art is a mask so it takes
              a thread colour instead of grey */}
          <div className="features-spotlight">
            <HandoffArt className="features-handoff" />
            {FEATURES.spotlight.map((f, i) => {
              const mask = `url(/booklet/illustrations/${f.art}.svg)`
              return (
                <article className={`feature-card feature-card--${i}`} key={f.key}>
                  <div className="feature-art" aria-hidden>
                    <span className="feature-ink" style={{ WebkitMaskImage: mask, maskImage: mask }} />
                  </div>
                  <div className="feature-body">
                    <h3>{f.title}</h3>
                    <p>{f.line}</p>
                  </div>
                </article>
              )
            })}
          </div>
          <div className="features-groups">
            {FEATURES.groups.map((g) => (
              <div className="features-group" key={g.label}>
                <div className="features-group-head">
                  <span
                    className="features-group-art"
                    aria-hidden
                    style={{
                      WebkitMaskImage: `url(/booklet/illustrations/${g.art}.svg)`,
                      maskImage: `url(/booklet/illustrations/${g.art}.svg)`,
                    }}
                  />
                  <div className="features-group-label">{g.label}</div>
                </div>
                <ul>
                  {g.items.map((it) => (
                    <li key={it.title}>
                      <h4>{it.title}</h4>
                      <p>{it.line}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
            </>
          )}
        </section>

        {/* surfaces (tabs) */}
        <section className="section wrap hairline" id="how">
          {/* footer links to /#how-it-works — same section, legacy anchor */}
          <span id="how-it-works" aria-hidden />
          <div className="eyebrow">{HOW.eyebrow}</div>
          <h2 className="h2">{HOW.title}</h2>
          <p className="lead">{HOW.lead}</p>
          <Link className="features-more" href="/how-an-order-runs">
            See how an order runs, from a brief to a piece ready to sell
            <ArrowRight aria-hidden />
          </Link>

          {HOW.layout === 'screens' ? (
            <HowScreens how={HOW} />
          ) : (
            <>
          <div className="tabbar" role="tablist" aria-label="Surfaces">
            {SURFACES.map((surf, i) => (
              <button
                key={surf.stage}
                type="button"
                className={`tabbar-btn${i === active ? ' active' : ''}`}
                onClick={() => setActive(i)}
              >
                {surf.stage}
              </button>
            ))}
          </div>

          <div className="how-stage" style={{ '--how-rot': `${active * 120}deg` } as CSSProperties}>
            <div className="how-glow" aria-hidden />
            <div className="how-shot active" key={active}>
              <div className="how-text">
                <h3>{s.title}</h3>
                <p>{s.blurb}</p>
                <ul>
                  {s.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </div>
              <div className="how-windows" aria-hidden>
                {s.windows.map((w) => (
                  <div className="mock" key={w.title}>
                    <div className="mock-bar"><i /><i /><i /><span className="mock-title">{w.title}</span></div>
                    <div className="mock-body">
                      {w.rows.map(([k, v], i) => (
                        <div className="row" key={k}>
                          <span className="k">{k}</span>
                          <span className={i === 0 ? 'chip ok' : 'v'}>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
            </>
          )}
        </section>


        {/* provenance — who / where / how, as a static card row */}
        <section className="section wrap hairline" id="makers">
          <div className="sec-head">
            <div className="eyebrow">{TRACE_BLOCK.eyebrow}</div>
            <h2 className="h2">{TRACE_BLOCK.title}</h2>
            <p className="lead">{TRACE_BLOCK.lead}</p>
          </div>
          {(TRACE_BLOCK as Record<string, any>).layout === 'stories' && Array.isArray((TRACE_BLOCK as Record<string, any>).stories) ? (
            <TraceStories stories={(TRACE_BLOCK as Record<string, any>).stories as TraceStory[]} label={(TRACE_BLOCK as Record<string, any>).storyLabel} okLabel={(TRACE_BLOCK as Record<string, any>).storyOkLabel} />
          ) : (
          <div className="trace-cards">
            {TRACE.map((item, i) => (
              <article className="trace-card" key={item.term}>
                <div className="trace-card-visual" aria-hidden>
                  <div className="mock">
                    <div className="mock-bar">
                      <i /><i /><i />
                      <span className="mock-bar-badge">{item.badge}</span>
                    </div>
                    <div className="mock-body">
                      {item.rows.map(([k, v]) => (
                        <div className="row" key={k}>
                          <span className="k">{k}</span>
                          <span className="v">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="trace-card-body">
                  <div className="trace-card-meta">
                    <span className="trace-card-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="trace-card-badge">{item.badge}</span>
                  </div>
                  <h3>{item.term}</h3>
                  <p>{item.line}</p>
                </div>
              </article>
            ))}
          </div>
          )}
        </section>

        {/* brands */}
        <section className="section wrap hairline" id="journal">
          <div className="eyebrow">{BRANDS_BLOCK.eyebrow}</div>
          <h2 className="h2">{BRANDS_BLOCK.title}</h2>
          {BRANDS_X.layout === 'stores' && Array.isArray(BRANDS_X.stores) ? (
            <>
              {BRANDS_X.lead ? <p className="lead">{BRANDS_X.lead}</p> : null}
              <BrandStores
                stores={BRANDS_X.stores as BrandStore[]}
                moreLabel={BRANDS_X.moreLabel}
                hideDomains={BRANDS_X.hideDomains}
              />
            </>
          ) : (
            <div className="brands-grid">
              {BRANDS.map((b) => (
                <div className="brand-card" key={b.brand}>
                  <p className="q">&ldquo;{b.quote}&rdquo;</p>
                  <div className="who"><b>{b.brand}</b><span>{b.role}</span></div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* pricing */}
        <section className="section wrap hairline" id="about">
          <div className="center">
            <div className="eyebrow">{PRICING.eyebrow}</div>
            <h2 className="h2 center">{PRICING.title}</h2>
            <p className="lead" style={{ marginLeft: 'auto', marginRight: 'auto' }}>{PRICING.lead}</p>
          </div>
          <div className="pricing-grid">
            {PRICING.plans.map((plan) => (
              <div className={`plan${plan.featured ? ' featured' : ''}`} key={plan.tag}>
                <span className="tag">{plan.tag}</span>
                <h3>{plan.name}</h3>
                <div className="price">{plan.price} <span>{plan.period}</span></div>
                <p className="desc">{plan.desc}</p>
                <ul>
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <div className="btn-wrap">
                  <Button asChild variant={plan.cta.variant === 'primary' ? 'primary' : 'secondary'}>
                    <Link href={plan.cta.href}>{plan.cta.label}</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
          {Array.isArray(PRICING_X.roles) && PRICING_X.roles.length ? (
            <>
              {PRICING_X.rolesTitle ? <h3 className="pricing-roles-title">{PRICING_X.rolesTitle}</h3> : null}
              <div className="pricing-roles">
                {PRICING_X.roles.map((r: any) => (
                  <div className="plan" key={r.tag}>
                    <span className="tag">{r.tag}</span>
                    <h3>{r.name}</h3>
                    <div className="price">{r.price} <span>{r.period}</span></div>
                    <p className="desc">{r.desc}</p>
                    <ul>
                      {(r.features ?? []).map((f: string) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                    {r.cta ? (
                      <div className="btn-wrap">
                        <Button asChild variant="secondary">
                          <Link href={r.cta.href}>{r.cta.label}</Link>
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </>
          ) : null}
          <p className="pricing-note">
            {PRICING.note}
            {(PRICING as Record<string, any>).more ? (
              <>
                {' '}
                <Link href={(PRICING as Record<string, any>).more.href}>{(PRICING as Record<string, any>).more.label} →</Link>
              </>
            ) : null}
          </p>
        </section>

        {/* capture */}
        <section className="section capture wrap hairline" id="waitlist">
          <div className="center">
            <HandoffArt variant="receive" className="capture-handoff" />
            <div className="eyebrow">{CAPTURE.eyebrow}</div>
            <h2 className="h2 center">{CAPTURE.title}</h2>
            <p className="lead" style={{ marginLeft: 'auto', marginRight: 'auto' }}>
              {CAPTURE.lead}
            </p>
          </div>
          {CAPTURE_X.layout === 'signup' && CAPTURE_X.cta ? (
            <div className="capture-actions">
              <Button asChild variant="primary" size="large">
                <Link href={CAPTURE_X.cta.href}>{CAPTURE_X.cta.label}</Link>
              </Button>
              {CAPTURE_X.secondary ? (
                <Button asChild variant="secondary" size="large">
                  <Link href={CAPTURE_X.secondary.href}>{CAPTURE_X.secondary.label}</Link>
                </Button>
              ) : null}
            </div>
          ) : (
            <CaptureForm CAPTURE={CAPTURE} />
          )}
        </section>

        {/* faq */}
        <section className="section wrap hairline">
          <div className="faq">
            <div>
              <div className="eyebrow">{FAQ_BLOCK.eyebrow}</div>
              <h2 className="h2">{FAQ_BLOCK.title}</h2>
              <FaqAsk faq={FAQ_X} />
            </div>
            <div>
              {(FAQ_X.layout === 'teaser' ? FAQS.slice(0, FAQ_X.teaserCount ?? 3) : FAQS).map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p className="a">{f.a}</p>
                </details>
              ))}
              {FAQ_X.more ? (
                <Link className="faq-more" href={FAQ_X.more.href}>
                  {FAQ_X.more.label} <ArrowRight aria-hidden />
                </Link>
              ) : null}
            </div>
          </div>
        </section>

        {/* close plate */}
        <section className="section wrap" id="demo">
          <div className="plate">
            <div className="dither" aria-hidden />
            <div className="inner">
              <div className="eyebrow">{PLATE.eyebrow}</div>
              <h2>{PLATE.title}</h2>
              <p>{PLATE.body}</p>
              <div className="hero-cta">
                <Button asChild variant="primary" size="large">
                  <Link href={PLATE.ctaPrimary.href}>
                    {PLATE.ctaPrimary.label}
                    <CheckCircleMiniSolid />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="large">
                  <Link href={PLATE.ctaSecondary.href}>
                    {PLATE.ctaSecondary.label}
                    <TriangleRightMini />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

/** "Still have a question?" — contact link, plus Discord once its href is set in the Faq block. */
function FaqAsk({ faq }: { faq: Record<string, any> }) {
  const links = [faq.contact, faq.discord].filter((l) => l && typeof l.href === 'string' && l.href.trim())
  if (!links.length) return null
  return (
    <div className="faq-ask">
      {faq.askTitle ? <p>{faq.askTitle}</p> : null}
      <div className="faq-ask-links">
        {links.map((l: { label: string; href: string }) => (
          <Button asChild variant="secondary" size="small" key={l.href}>
            <a href={l.href} {...(/^https?:/.test(l.href) ? { target: '_blank', rel: 'noopener' } : {})}>
              {l.label}
            </a>
          </Button>
        ))}
      </div>
    </div>
  )
}
