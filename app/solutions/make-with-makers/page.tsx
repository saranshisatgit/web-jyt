import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@medusajs/ui'
import { headers } from 'next/headers'
import { Navbar } from '@/components/navbar'
import { HeroArt } from '@/components/hero-art'
import { Illustration, type IllustrationName } from '@/components/house-of-hands'
import { MakersReel } from '@/components/make-with-makers/makers-reel'
import { MediaMarquee, TextMarquee } from '@/components/make-with-makers/marquees'
import { ScreenSlider } from '@/components/make-with-makers/screen-slider'
import { Threads } from '@/components/make-with-makers/threads'
import s from '@/components/make-with-makers/mwm.module.css'
import { getPageContent } from '@/lib/page-content'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'

export const metadata: Metadata = {
  title: 'Have it made: your design, a maker’s hands, paid through JYT',
  description:
    'Producers ask makers for estimates priced from their own rate cards, compare them, and pay a deposit through JYT. Makers get priced requests and paid jobs. Then sell anywhere.',
}

type Cta = { label: string; href: string }
type Head = { eyebrow: string; title: string }
type Content = {
  hero: Head & { subtitle: string; primaryCta: Cta; secondaryCta: Cta }
  reel: Head & { body: string }
  marquee: string[]
  audiences: Head & {
    items: { who: string; illustration: IllustrationName; title: string; body: string; points: string[]; cta: Cta }[]
  }
  steps: Head & { items: { n: string; illustration: IllustrationName; title: string; body: string }[] }
  screens: Head & { items: { src: string; caption: string }[] }
  trust: Head & { items: { title: string; body: string }[] }
  mediaStrip: Head
  sell: Head & {
    body: string
    items: { illustration: IllustrationName; title: string; body: string; href: string; label: string }[]
  }
  cta: { title: string; body: string; primaryCta: Cta; secondaryCta: Cta }
}

type Img = { url: string; alt: string }

/** Photos of real work from our media library; local photos if the backend is unreachable. */
async function getWorkImages(): Promise<Img[]> {
  const fallback: Img[] = [
    { url: '/booklet/house-of-hands.jpg', alt: 'House of Hands' },
    { url: '/screenshots/moodboard.jpg', alt: 'A moodboard' },
    { url: '/storefront-previews/raja-shawls.png', alt: 'Raja Shawls' },
    { url: '/storefront-previews/uniquepashmina.png', alt: 'Unique Pashmina' },
    { url: '/storefront-previews/gof-asia.png', alt: 'GOF Asia' },
  ]
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '')
  if (!apiBase) return fallback
  try {
    type Media = { file_path?: string; mime_type?: string; alt_text?: string | null; title?: string | null }
    // A curated album ("Made by our makers") when one is set, so editors choose
    // the pieces shown; otherwise the random public image pool.
    const albumId = process.env.NEXT_PUBLIC_MAKERS_MEDIA_ALBUM_ID
    const load = async (withAlbum: boolean): Promise<Media[]> => {
      const params = new URLSearchParams({ type: 'image', limit: '14', random: 'true' })
      if (withAlbum && albumId) params.set('album_id', albumId)
      const res = await fetch(`${apiBase}/media?${params.toString()}`, { next: { revalidate: 600 } })
      if (!res.ok) return []
      return ((await res.json()) as { medias?: Media[] }).medias ?? []
    }
    let medias = albumId ? await load(true) : []
    if (medias.length < 5) medias = await load(false)
    const imgs = medias
      .filter((m) => m.file_path && /^https?:\/\//i.test(m.file_path) && (!m.mime_type || m.mime_type.startsWith('image/')))
      .map((m) => ({ url: encodeURI(m.file_path as string), alt: m.alt_text || m.title || 'Work by a JYT maker' }))
    return imgs.length >= 5 ? imgs : fallback
  } catch {
    return fallback
  }
}

/** An outside link (the partner portal) opens normally; inside links use the router. */
function CtaLink({ cta, variant }: { cta: Cta; variant?: 'secondary' }) {
  const outside = cta.href.startsWith('http')
  return (
    <Button asChild variant={variant}>
      {outside ? <a href={cta.href}>{cta.label}</a> : <Link href={cta.href}>{cta.label}</Link>}
    </Button>
  )
}

function SectionHead({ h }: { h: Head }) {
  return (
    <div className="kt-section-head">
      <div className="kt-eyebrow">{h.eyebrow}</div>
      <h2 className="kt-display m">{h.title}</h2>
    </div>
  )
}

export default async function MakeWithMakersPage() {
  const hd = await headers()
  const locale = hd.get('x-locale') || DEFAULT_LOCALE
  const content = (await getPageContent('make-with-makers', locale)) as unknown as Content
  const { hero, reel, marquee, audiences, steps, screens, trust, mediaStrip, sell, cta } = content
  const work = await getWorkImages()

  return (
    <main>
      <Navbar />

      {/* Hero */}
      <section className="kt-hero relative isolate">
        <HeroArt />
        <div className="container kt-hero-content">
          <div className="kt-eyebrow">{hero.eyebrow}</div>
          <h1 className="kt-display l" style={{ marginTop: '16px' }}>{hero.title}</h1>
          <p className="muted" style={{ fontSize: '19px', lineHeight: 1.55, marginTop: '20px', maxWidth: '760px' }}>
            {hero.subtitle}
          </p>
          <div style={{ marginTop: '36px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            <CtaLink cta={hero.primaryCta} />
            <Link className="kt-link" href={hero.secondaryCta.href}>{hero.secondaryCta.label}</Link>
          </div>
        </div>
      </section>

      {/* The reel: design → makers → estimate → ready to sell */}
      <section className="kt-section relative isolate" style={{ overflow: 'hidden' }}>
        <Threads />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="kt-mockup-split">
            <div style={{ alignContent: 'center', display: 'grid', gap: 16 }}>
              <div className="kt-eyebrow">{reel.eyebrow}</div>
              <h2 className="kt-display m">{reel.title}</h2>
              <p className="muted" style={{ fontSize: '18px', lineHeight: 1.6 }}>{reel.body}</p>
            </div>
            <MakersReel images={work.slice(0, 6)} />
          </div>
        </div>
      </section>

      <TextMarquee phrases={marquee} />

      {/* Two audiences */}
      <section className="kt-section">
        <div className="container">
          <SectionHead h={audiences} />
          <div className={s.grid2}>
            {audiences.items.map((a) => (
              <div className="kt-card" key={a.who} style={{ display: 'flex', flexDirection: 'column' }}>
                <span className={s.illPlate}><Illustration name={a.illustration} width={140} /></span>
                <div className="kt-meta" style={{ color: 'var(--accent-deep)', marginTop: '20px' }}>{a.who}</div>
                <h3 className="kt-display s" style={{ marginTop: '8px', fontSize: '24px' }}>{a.title}</h3>
                <p className="muted" style={{ marginTop: '12px', lineHeight: 1.6 }}>{a.body}</p>
                <ul style={{ marginTop: '16px', paddingLeft: '20px', lineHeight: 1.8, flex: 1, listStyle: 'disc' }}>
                  {a.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <div style={{ marginTop: '24px' }}>
                  <CtaLink cta={a.cta} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps, 2 × 2 */}
      <section className="kt-section">
        <div className="container">
          <SectionHead h={steps} />
          <div className={s.grid2}>
            {steps.items.map((st) => (
              <div className="kt-card" key={st.n} style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
                <span className={s.illPlate}><Illustration name={st.illustration} width={110} /></span>
                <div>
                  <div className="kt-meta" style={{ color: 'var(--accent-deep)' }}>{st.n}</div>
                  <h3 className="kt-display s" style={{ marginTop: '8px', fontSize: '22px' }}>{st.title}</h3>
                  <p className="muted" style={{ marginTop: '10px', lineHeight: 1.6 }}>{st.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real screens, sliding, over the moving threads */}
      <section className="kt-section relative isolate" style={{ overflow: 'hidden' }}>
        <Threads around />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <SectionHead h={screens} />
          <ScreenSlider screens={screens.items} />
        </div>
      </section>

      {/* Trust, 2 × 2 */}
      <section className="kt-section">
        <div className="container">
          <SectionHead h={trust} />
          <div className={s.grid2}>
            {trust.items.map((b) => (
              <div className="kt-card" key={b.title}>
                <div className="kt-meta" style={{ color: 'var(--accent-deep)' }}>{b.title}</div>
                <p className="muted" style={{ marginTop: '10px', lineHeight: 1.6, fontSize: 17 }}>{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real work from our makers, from the media library */}
      <section className="kt-section" style={{ paddingBottom: 0 }}>
        <div className="container">
          <SectionHead h={mediaStrip} />
        </div>
        <MediaMarquee images={work} />
      </section>

      {/* Then sell it */}
      <section className="kt-section relative isolate" style={{ overflow: 'hidden' }}>
        <Threads />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <SectionHead h={sell} />
          <p className="muted" style={{ fontSize: '18px', lineHeight: 1.6, maxWidth: '760px' }}>{sell.body}</p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: 24,
              marginTop: 28,
            }}
          >
            {sell.items.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                className="kt-card"
                style={{ display: 'flex', flexDirection: 'column', textDecoration: 'none', color: 'inherit' }}
              >
                <span className={s.illPlate}><Illustration name={it.illustration} width={120} /></span>
                <h3 className="kt-display s" style={{ marginTop: '18px', fontSize: '22px' }}>{it.title}</h3>
                <p className="muted" style={{ marginTop: '10px', lineHeight: 1.6, flex: 1 }}>{it.body}</p>
                <span className="kt-link" style={{ marginTop: 18 }}>{it.label} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="kt-section">
        <div className="container">
          <h2 className="kt-display m">{cta.title}</h2>
          <p className="muted" style={{ maxWidth: '640px' }}>{cta.body}</p>
          <div style={{ marginTop: '32px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            <CtaLink cta={cta.primaryCta} />
            <CtaLink cta={cta.secondaryCta} variant="secondary" />
          </div>
        </div>
      </section>
    </main>
  )
}
