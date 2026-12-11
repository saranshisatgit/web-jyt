import type { Metadata } from 'next'
import { Navbar } from '@/components/navbar'
import { getHomeContent } from '@/lib/home-content'
import { PRICING_FAQ } from '@/lib/pricing-faq'

// The questions people ask, in one place: the home page's FAQ (CMS block
// "Faq Section", the home shows its first few and links here) and the
// pricing questions shared with /pricing.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Questions',
  description: 'How Luna works, who it is for, what it costs, and how makers are paid.',
}

type QA = { q: string; a: string }

function Group({ eyebrow, title, items, id }: { eyebrow: string; title: string; items: QA[]; id: string }) {
  if (!items.length) return null
  return (
    <section className="kt-section" id={id}>
      <div className="container">
        <div className="kt-section-head">
          <div className="kt-eyebrow">{eyebrow}</div>
          <h2 className="kt-display m">{title}</h2>
        </div>
        <ul className="kt-list" style={{ maxWidth: '880px' }}>
          {items.map((item, i) => (
            <li key={item.q}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <b style={{ fontSize: '19px' }}>{item.q}</b>
                <span style={{ fontSize: '16px', lineHeight: 1.55 }}>{item.a}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default async function FaqPage() {
  const home = await getHomeContent()
  const general: QA[] = home.content.faq?.items ?? []
  return (
    <main>
      <Navbar />
      <section className="kt-hero">
        <div className="container">
          <span className="kt-eyebrow">
            <span className="dot" aria-hidden />
            FAQ
          </span>
          <h1 className="kt-display xl" style={{ marginTop: '32px', marginBottom: '24px' }}>
            Questions, <em>answered</em>.
          </h1>
          <p className="muted" style={{ fontSize: '21px', maxWidth: '680px', lineHeight: 1.45, margin: 0 }}>
            How Luna works, what it costs, and how makers are paid. Something missing?{' '}
            <a href="/contact" style={{ textDecoration: 'underline' }}>Ask us</a>.
          </p>
        </div>
      </section>
      <Group id="luna" eyebrow="About Luna" title="How it works" items={general} />
      <Group id="pricing" eyebrow="Pricing" title="What it costs" items={PRICING_FAQ} />
    </main>
  )
}
