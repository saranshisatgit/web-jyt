'use client'

import React from 'react'
import { Button } from '@medusajs/ui'
import { Navbar } from '@/components/navbar'
import { useCurrency } from '@/app/context/currency-context'
import { formatPrice } from '@/lib/currency'

// The standard pricing. Every figure here is the one in the seller and maker
// terms (/seller-terms, section 4). Change the terms first, then this page,
// never the other way round.

type Plan = {
  name: string
  slug: string
  who: string
  /** Monthly platform fee in INR; null = agreed with you. */
  monthlyInr: number | null
  charges: string[]
  cta: { label: string; href: string }
  featured?: boolean
}

const PLANS: Plan[] = [
  {
    name: 'JYT takes the payment',
    slug: 'jyt-collects',
    who: 'For most sellers. Buyers pay through JYT, and we pay you.',
    monthlyInr: 0,
    charges: [
      '2% for payments, on the order total',
      '15% commission, taken from your payout',
      'When a maker ships for you, the 15% is only on your share',
      'We handle refunds and tax on these sales',
      'Paid 7 days after the buyer has everything',
    ],
    cta: { label: 'Join as a seller', href: 'https://partner.jaalyantra.com/register' },
    featured: true,
  },
  {
    name: 'Your own payment account',
    slug: 'own-payments',
    who: 'For sellers who want the money straight into their own PayU or Stripe.',
    monthlyInr: 1000,
    charges: [
      'A platform fee of ₹1,000 a month, or ₹10,000 a year',
      '15% on sales through your JYT store, and to buyers JYT brings you',
      '15% on goods made or shipped by makers JYT onboarded',
      "You pay your payment provider's own fees",
      'Refunds, tax and paying makers are yours to handle',
    ],
    cta: { label: 'Talk to us', href: '/contact' },
  },
  {
    name: 'Your own JYT instance',
    slug: 'dedicated',
    who: 'For larger brands that want their own copy of the platform.',
    monthlyInr: null,
    charges: [
      'A platform fee for the instance, agreed with you',
      '15% on sales to buyers JYT brings you',
      '15% on goods made or shipped by makers JYT onboarded',
      'Your own payment account and domain',
    ],
    cta: { label: 'Talk to us', href: '/contact' },
  },
]

const FAQ: { q: string; a: string }[] = [
  {
    q: 'Who counts as a buyer JYT brings?',
    a: "Anyone who buys through us: on JYT's own store, through a partner who sells through JYT, or through our references and referral links.",
  },
  {
    q: 'Which makers count as onboarded by JYT?',
    a: 'Makers we found, checked and brought onto the platform. Today that is every maker on JYT.',
  },
  {
    q: 'On my own payment account, which sales does the 15% cover?',
    a: 'Sales made through your JYT store, and sales to buyers JYT brings you. Payment costs are never on it: you pay your own provider for those.',
  },
  {
    q: 'How do I pay the monthly fee and commission on my own payment account?',
    a: 'We add them up once a month. We take them first from anything JYT owes you, and send you a payment link for the rest.',
  },
  {
    q: 'Do makers pay anything to join?',
    a: "No. A maker is paid what the seller agreed for each product, once the courier has the parcel. A maker who shipped as asked keeps their pay if the buyer returns it.",
  },
  {
    q: 'Who carries returns?',
    a: "The seller. When JYT took the payment, we cover anything beyond the seller's share.",
  },
  {
    q: 'Can the prices change?',
    a: 'Only with 15 days notice. The full rules are in our seller and maker terms.',
  },
]

export default function Pricing() {
  return (
    <main>
      <Navbar />
      <Hero />
      <Plans />
      <Faq />
    </main>
  )
}

function Hero() {
  return (
    <section className="kt-hero">
      <div className="container">
        <div className="kt-hero-grid">
          <div>
            <span className="kt-eyebrow">
              <span className="dot" aria-hidden />
              Pricing
            </span>
            <h1 className="kt-display xl" style={{ marginTop: '32px', marginBottom: '24px' }}>
              Simple pricing, <em>written down</em>.
            </h1>
            <p className="muted" style={{ fontSize: '21px', maxWidth: '680px', lineHeight: 1.45, margin: 0 }}>
              No sign-up fee and no listing fee. Let JYT take the payment and pay nothing a month, or keep your
              own payment account for a small monthly fee.
            </p>
          </div>
          <aside className="kt-hero-side">
            <div className="row"><span className="k">Monthly</span><span className="v">₹0 or ₹1,000</span></div>
            <div className="row"><span className="k">Commission</span><span className="v">15%</span></div>
            <div className="row"><span className="k">Payments</span><span className="v">2%</span></div>
            <div className="row"><span className="k">Makers</span><span className="v">Free</span></div>
          </aside>
        </div>
      </div>
    </section>
  )
}

function Price({ inr }: { inr: number | null }) {
  const currency = useCurrency()
  if (inr === null) {
    return <span style={{ fontSize: '40px' }}>Agreed with you</span>
  }
  return (
    <>
      {`₹${inr.toLocaleString('en-IN')}`}
      <span style={{ fontSize: '18px', color: 'var(--ink-soft)', fontFamily: 'var(--font-sans)', marginLeft: '8px' }}>
        / month
      </span>
      {inr > 0 && currency.code !== 'INR' ? (
        <span
          className="muted"
          style={{ display: 'block', fontSize: '14px', fontFamily: 'var(--font-sans)', marginTop: '8px' }}
        >
          about {formatPrice(inr, currency)}, billed in rupees
        </span>
      ) : null}
    </>
  )
}

function Plans() {
  return (
    <section className="kt-section" id="plans">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <article
              key={plan.slug}
              className={`kt-card${plan.featured ? ' accent' : ''}`}
              style={plan.featured ? undefined : { background: 'var(--cream)' }}
            >
              <div className="kt-meta" style={{ color: 'var(--accent-deep)', letterSpacing: '0.14em' }}>
                {plan.name}
              </div>
              <div
                className="serif"
                style={{ fontSize: '72px', lineHeight: 0.95, letterSpacing: '-0.02em', margin: '16px 0 8px' }}
              >
                <Price inr={plan.monthlyInr} />
              </div>
              <p className="muted" style={{ fontSize: '15px', margin: '0 0 24px' }}>
                {plan.who}
              </p>
              <ul className="kt-dash-list" style={{ marginBottom: '32px' }}>
                {plan.charges.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <Button asChild variant={plan.featured ? 'primary' : 'secondary'}>
                <a href={plan.cta.href} style={{ marginTop: 'auto' }}>
                  {plan.cta.label}
                </a>
              </Button>
            </article>
          ))}
        </div>
        <p className="muted" style={{ fontSize: '14px', marginTop: '32px' }}>
          Every charge shows in your partner portal before it is taken. The full rules are in
          our <a href="/seller-terms" style={{ textDecoration: 'underline' }}>seller and maker terms</a>.
        </p>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section className="kt-section" id="faq">
      <div className="container">
        <div className="kt-section-head">
          <div className="kt-eyebrow">Things people ask</div>
          <h2 className="kt-display m">Common <em>questions</em>.</h2>
        </div>
        <ul className="kt-list" style={{ maxWidth: '880px' }}>
          {FAQ.map((item, i) => (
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
