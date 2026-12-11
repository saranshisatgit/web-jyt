import type { Metadata } from 'next'
import { Button } from '@medusajs/ui'
import { Navbar } from '@/components/navbar'
import { getHomeContent } from '@/lib/home-content'
import { requestLocale } from '@/lib/i18n/request-locale'
import { loadTranslations } from '@/lib/i18n/translations'
import enMessages from '@/messages/en-IN.json'
import { PRICING_FAQ } from '@/lib/pricing-faq'

// The questions people ask, in one place: the home page's FAQ (CMS block
// "Faq Section", the home shows its first few and links here) and the
// pricing questions shared with /pricing.
export const revalidate = 3600

type FaqText = typeof enMessages.faqPage & { pricingItems?: QA[] }

/** The page's own text in the visitor's language, English where missing. */
async function faqText(): Promise<FaqText> {
  const msgs = (await loadTranslations(await requestLocale())) as { faqPage?: Partial<FaqText> }
  return { ...enMessages.faqPage, ...(msgs.faqPage ?? {}) }
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await faqText()
  return { title: t.metaTitle, description: t.metaDescription }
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
  const [home, t] = await Promise.all([getHomeContent(await requestLocale()), faqText()])
  const general: QA[] = home.content.faq?.items ?? []
  // Contact + Discord links come from the Faq block; Discord shows once its href is set.
  const faq = home.content.faq as Record<string, any>
  const asks = [faq?.contact ?? { label: t.contact, href: '/contact' }, faq?.discord].filter(
    (l): l is { label: string; href: string } => !!l && typeof l.href === 'string' && !!l.href.trim()
  )
  return (
    <main>
      <Navbar />
      <section className="kt-hero">
        <div className="container">
          <span className="kt-eyebrow">
            <span className="dot" aria-hidden />
            {t.eyebrow}
          </span>
          <h1 className="kt-display xl" style={{ marginTop: '32px', marginBottom: '24px' }}>
            {t.title} <em>{t.titleEm}</em>.
          </h1>
          <p className="muted" style={{ fontSize: '21px', maxWidth: '680px', lineHeight: 1.45, margin: 0 }}>
            {t.lead}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '28px' }}>
            {asks.map((l) => (
              <Button asChild variant="secondary" key={l.href}>
                <a href={l.href} {...(/^https?:/.test(l.href) ? { target: '_blank', rel: 'noopener' } : {})}>
                  {l.label}
                </a>
              </Button>
            ))}
          </div>
        </div>
      </section>
      <Group id="luna" eyebrow={t.generalEyebrow} title={t.generalTitle} items={general} />
      <Group
        id="pricing"
        eyebrow={t.pricingEyebrow}
        title={t.pricingTitle}
        items={t.pricingItems?.length === PRICING_FAQ.length ? t.pricingItems : PRICING_FAQ}
      />
    </main>
  )
}
