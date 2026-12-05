/* eslint-disable @next/next/no-img-element -- portal screenshots, already sized */
import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@medusajs/ui'
import { headers } from 'next/headers'
import { Navbar } from '@/components/navbar'
import { HeroArt } from '@/components/hero-art'
import { Illustration, type IllustrationName } from '@/components/house-of-hands'
import { getPageContent } from '@/lib/page-content'
import { DEFAULT_LOCALE } from '@/lib/i18n/config'

export const metadata: Metadata = {
  title: 'Have it made: your design, a maker’s hands, paid through JYT',
  description:
    'Producers ask makers for estimates priced from their own rate cards, compare them, and pay a deposit through JYT. Makers get priced requests and paid jobs.',
}

type Cta = { label: string; href: string }
type Head = { eyebrow: string; title: string }
type Content = {
  hero: Head & { subtitle: string; primaryCta: Cta; secondaryCta: Cta; image: string; imageAlt: string }
  audiences: Head & {
    items: { who: string; illustration: IllustrationName; title: string; body: string; points: string[]; cta: Cta }[]
  }
  steps: Head & { items: { n: string; illustration: IllustrationName; title: string; body: string }[] }
  screens: Head & { items: { src: string; caption: string }[] }
  trust: Head & { items: { title: string; body: string }[] }
  cta: { title: string; body: string; primaryCta: Cta; secondaryCta: Cta }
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

export default async function MakeWithMakersPage() {
  const h = await headers()
  const locale = h.get('x-locale') || DEFAULT_LOCALE
  const content = (await getPageContent('make-with-makers', locale)) as unknown as Content
  const { hero, audiences, steps, screens, trust, cta } = content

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
          <div
            style={{
              marginTop: '56px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '32px',
              alignItems: 'center',
            }}
          >
            <figure style={{ margin: 0, gridColumn: 'span 2', maxWidth: '100%' }}>
              <img
                src={hero.image}
                alt={hero.imageAlt}
                style={{
                  width: '100%',
                  maxWidth: '760px',
                  borderRadius: '12px',
                  boxShadow: '0 12px 40px rgba(0,0,0,.08)',
                  display: 'block',
                }}
              />
            </figure>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Illustration name="deal" width={220} />
            </div>
          </div>
        </div>
      </section>

      {/* Two audiences */}
      <section className="kt-section">
        <div className="container">
          <div className="kt-section-head">
            <div className="kt-eyebrow">{audiences.eyebrow}</div>
            <h2 className="kt-display m">{audiences.title}</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            {audiences.items.map((a) => (
              <div className="kt-card" key={a.who} style={{ display: 'flex', flexDirection: 'column' }}>
                <Illustration name={a.illustration} width={140} />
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

      {/* Steps */}
      <section className="kt-section">
        <div className="container">
          <div className="kt-section-head">
            <div className="kt-eyebrow">{steps.eyebrow}</div>
            <h2 className="kt-display m">{steps.title}</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginTop: '8px' }}>
            {steps.items.map((s) => (
              <div className="kt-card" key={s.n}>
                <Illustration name={s.illustration} width={96} />
                <div className="kt-meta" style={{ color: 'var(--accent-deep)', marginTop: '16px' }}>{s.n}</div>
                <h3 className="kt-display s" style={{ marginTop: '8px', fontSize: '20px' }}>{s.title}</h3>
                <p className="muted" style={{ marginTop: '10px', lineHeight: 1.55 }}>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Screens */}
      <section className="kt-section">
        <div className="container">
          <div className="kt-section-head">
            <div className="kt-eyebrow">{screens.eyebrow}</div>
            <h2 className="kt-display m">{screens.title}</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 480px), 1fr))', gap: '32px' }}>
            {screens.items.map((sc) => (
              <figure key={sc.src} style={{ margin: 0 }}>
                <img
                  src={sc.src}
                  alt={sc.caption}
                  loading="lazy"
                  style={{ width: '100%', borderRadius: '10px', border: '1px solid var(--line, rgba(0,0,0,.08))', display: 'block' }}
                />
                <figcaption className="muted" style={{ marginTop: '10px', lineHeight: 1.5 }}>{sc.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="kt-section">
        <div className="container">
          <div className="kt-section-head">
            <div className="kt-eyebrow">{trust.eyebrow}</div>
            <h2 className="kt-display m">{trust.title}</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
            {trust.items.map((b) => (
              <div className="kt-card" key={b.title}>
                <div className="kt-meta" style={{ color: 'var(--accent-deep)' }}>{b.title}</div>
                <p className="muted" style={{ marginTop: '10px', lineHeight: 1.55 }}>{b.body}</p>
              </div>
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
