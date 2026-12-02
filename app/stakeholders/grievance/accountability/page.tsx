import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { CheckMini } from '@medusajs/icons'
import { Navbar } from '@/components/navbar'
import { HeroArt } from '@/components/hero-art'
import { SectionLoading } from '@/components/section-loading'
import { AnimatedNumber } from '@/components/animated-number'
import {
  SectionHead,
  SectionLede,
  CriteriaMapCard,
  PdfLink,
  RefChip,
  ON_DARK_MUTE,
} from '@/components/criteria-blocks'
import { brandFromKey } from '@/lib/brand'
import log from '@/data/grievance-log.json'

export const metadata: Metadata = {
  title: 'Grievance tracking & accountability',
  description:
    'How Kind Health Tech SIA tracks grievances and assigns accountability for resolving them under B Corp PSG 3.2 — the ticket system behind the procedure, the officers responsible for it, and the annual summaries of status and subject.',
}

type SideStat = {
  label: string
  value: string
  animatedValue?: { start: number; end: number; decimals?: number }
}

const heroSide = log.hero.side as SideStat[]

export default async function GrievanceAccountabilityPage() {
  const h = await headers()
  const brand = brandFromKey(h.get('x-brand'))

  return (
    <main>
      <Navbar />
      <Suspense fallback={<SectionLoading />}>
        <AccountabilityHero />
      </Suspense>
      <Suspense fallback={<SectionLoading />}>
        <TrackingSystem />
      </Suspense>
      <Suspense fallback={<SectionLoading />}>
        <Officers />
      </Suspense>
      <Suspense fallback={<SectionLoading />}>
        <Effectiveness />
      </Suspense>
      <Suspense fallback={<SectionLoading />}>
        <CriteriaRecord email={brand.emails.primary} />
      </Suspense>
    </main>
  )
}

/* ---------------- HERO ---------------- */

function AccountabilityHero() {
  const { hero } = log
  return (
    <section className="kt-hero relative isolate">
      <HeroArt />
      <div className="container kt-hero-content">
        <div className="kt-hero-grid">
          <div>
            <span className="kt-eyebrow">
              <span className="dot" aria-hidden />
              {hero.eyebrow}
            </span>
            <h1 className="kt-display xl" style={{ marginTop: '20px', marginBottom: '16px' }}>
              {hero.title}
            </h1>
            <p
              className="muted"
              style={{ fontSize: '18px', maxWidth: '560px', lineHeight: 1.55, margin: 0 }}
            >
              {hero.subtitle}
            </p>
            <div className="flex flex-wrap" style={{ gap: 8, marginTop: 28 }}>
              {hero.pills.map((pill) => (
                <span key={pill} className="kt-pill">
                  <CheckMini style={{ width: 12, height: 12, color: 'var(--pill-check, var(--accent-deep))' }} />
                  {pill}
                </span>
              ))}
              <PdfLink href="/psg/psg-3.2.pdf">Download the record (PDF)</PdfLink>
            </div>
          </div>
          <aside className="kt-hero-side">
            {heroSide.map((stat) => {
              const unit = stat.animatedValue ? stat.value.replace(/[0-9.,]+/g, '').trim() : ''
              return (
                <div key={stat.label} className="row">
                  <span className="k">{stat.label}</span>
                  <span className="v">
                    {stat.animatedValue ? (
                      <>
                        <AnimatedNumber
                          start={stat.animatedValue.start}
                          end={stat.animatedValue.end}
                          decimals={stat.animatedValue.decimals}
                        />
                        {unit && <span>{unit}</span>}
                      </>
                    ) : (
                      stat.value
                    )}
                  </span>
                </div>
              )
            })}
          </aside>
        </div>
      </div>
    </section>
  )
}

/* ---------------- 3.2.1 — THE TRACKING SYSTEM ---------------- */

function TrackingSystem() {
  const { tracking } = log
  return (
    <section className="kt-section">
      <div className="container">
        <SectionHead
          eyebrow={tracking.eyebrow}
          criteriaPill={tracking.criteriaPill}
          title={tracking.title}
        />
        <SectionLede text={tracking.lead} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ marginTop: 48 }}>
          {tracking.flow.map((step) => (
            <article key={step.n} className="kt-card hover" style={{ padding: 28 }}>
              <div className="kt-meta" style={{ color: 'var(--accent-deep)' }}>
                {step.n}
              </div>
              <h3 className="kt-card-title" style={{ fontSize: 24, margin: '14px 0 10px' }}>
                {step.title}
              </h3>
              <p className="kt-card-body" style={{ fontSize: 15, lineHeight: 1.55 }}>
                {step.body}
              </p>
            </article>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ marginTop: 24 }}>
          <div className="kt-card flat" style={{ padding: 0 }}>
            <div className="kt-meta" style={{ color: 'var(--ink-mute)', marginBottom: 12 }}>
              {tracking.statusesLabel}
            </div>
            <div className="flex flex-wrap" style={{ gap: 8 }}>
              {tracking.statuses.map((status, i) => (
                <span key={status} className="kt-pill">
                  {i > 0 && (
                    <CheckMini
                      style={{ width: 10, height: 10, color: 'var(--pill-check, var(--accent-deep))' }}
                    />
                  )}
                  {status}
                </span>
              ))}
            </div>
          </div>
          <div className="kt-card flat" style={{ padding: 0 }}>
            <div className="kt-meta" style={{ color: 'var(--ink-mute)', marginBottom: 12 }}>
              {tracking.subjectsLabel}
            </div>
            <div className="flex flex-wrap" style={{ gap: 8 }}>
              {tracking.subjects.map((subject) => (
                <span key={subject} className="kt-pill">
                  {subject}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="kt-card accent" style={{ marginTop: 48, padding: '32px 40px' }}>
          <h3 className="kt-card-title" style={{ fontSize: 26, margin: '0 0 12px' }}>
            {tracking.summary.title}
          </h3>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.55, maxWidth: 640, margin: 0 }}>
            {tracking.summary.lead}
          </p>
          <table style={{ width: '100%', marginTop: 24, borderCollapse: 'collapse' }}>
            <tbody>
              {tracking.summary.schedule.map((row, i) => (
                <tr
                  key={row.period}
                  style={{
                    borderTop: i === 0 ? '1px solid var(--rule)' : undefined,
                    borderBottom: '1px solid var(--rule-soft)',
                  }}
                >
                  <td
                    style={{
                      padding: '14px 0',
                      fontSize: 15,
                      color: 'var(--ink)',
                      width: '55%',
                    }}
                  >
                    {row.period}
                  </td>
                  <td className="kt-meta" style={{ color: 'var(--accent-deep)' }}>
                    Published {row.publication}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.55, maxWidth: 640, margin: '20px 0 0' }}>
            {tracking.summary.note}
          </p>
        </div>
      </div>
    </section>
  )
}

/* ---------------- 3.2.2 — OFFICERS ---------------- */

function Officers() {
  const { officers } = log
  return (
    <section className="kt-section" style={{ background: 'var(--ink-dark-bg)', padding: '96px 0' }}>
      <div className="container">
        <SectionHead
          eyebrow={officers.eyebrow}
          criteriaPill={officers.criteriaPill}
          title={officers.title}
          onDark
        />
        <SectionLede text={officers.lead} onDark />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ marginTop: 48 }}>
          {officers.people.map((person) => (
            <article key={person.ref} className="kt-card dark" style={{ padding: 32 }}>
              <RefChip>{person.ref}</RefChip>
              <h3
                className="serif"
                style={{ fontSize: 28, lineHeight: 1.1, margin: '16px 0 6px', color: 'var(--on-dark)' }}
              >
                {person.name}
              </h3>
              <div className="kt-meta" style={{ color: ON_DARK_MUTE }}>
                {person.role}
              </div>
              <hr className="kt-rule" style={{ margin: '20px 0' }} />
              <ul className="kt-dash-list">
                {person.duties.map((duty) => (
                  <li key={duty}>{duty}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p
          style={{
            marginTop: 32,
            fontSize: 15,
            lineHeight: 1.55,
            color: ON_DARK_MUTE,
            maxWidth: 720,
            marginInline: 'auto',
            textAlign: 'center',
          }}
        >
          {officers.firewall}
        </p>
      </div>
    </section>
  )
}

/* ---------------- 3.2.3 — EFFECTIVENESS ---------------- */

function Effectiveness() {
  const { effectiveness } = log
  return (
    <section className="kt-section">
      <div className="container">
        <SectionHead
          eyebrow={effectiveness.eyebrow}
          criteriaPill={effectiveness.criteriaPill}
          title={effectiveness.title}
        />
        <SectionLede text={effectiveness.lead} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ marginTop: 48 }}>
          <article className="kt-card hover" style={{ padding: 32 }}>
            <div className="kt-meta" style={{ color: 'var(--accent-deep)' }}>
              {effectiveness.statement.title}
            </div>
            <p style={{ fontSize: 16, lineHeight: 1.6, margin: '14px 0 0', color: 'var(--ink)' }}>
              {effectiveness.statement.body}
            </p>
          </article>
          <article className="kt-card hover" style={{ padding: 32 }}>
            <div className="kt-meta" style={{ color: 'var(--ink-mute)' }}>
              {effectiveness.whenFiled.title}
            </div>
            <ul className="kt-dash-list" style={{ marginTop: 16 }}>
              {effectiveness.whenFiled.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  )
}

/* ---------------- CRITERIA RECORD & FOOTNOTE ---------------- */

function CriteriaRecord({ email }: { email: string }) {
  return (
    <section className="kt-section">
      <div className="container">
        <CriteriaMapCard
          rows={log.criteriaMap}
          footer={
            <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--ink-soft)', margin: 0, maxWidth: 640 }}>
              The ticketing model behind this record is specified for the platform backend — intake
              already issues the reference; the ledger tracks the rest.
            </p>
          }
        />

        <div className="text-center" style={{ marginTop: 56 }}>
          <p
            className="muted"
            style={{ fontSize: 13, maxWidth: 620, margin: '0 auto', lineHeight: 1.6 }}
          >
            {log.footnote}
          </p>
          <div
            className="kt-meta"
            style={{ marginTop: 24, display: 'flex', justifyContent: 'center', gap: 28, flexWrap: 'wrap' }}
          >
            <Link href="/stakeholders/grievance" style={{ color: 'var(--accent-deep)' }}>
              The grievance procedure (PSG 3.1) →
            </Link>
            <Link href="/stakeholders" style={{ color: 'var(--accent-deep)' }}>
              Stakeholder governance →
            </Link>
            <Link href="/purpose" style={{ color: 'var(--accent-deep)' }}>
              Purpose statement →
            </Link>
            <a href={`mailto:${email}`} style={{ color: 'var(--accent-deep)' }}>
              {email}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
