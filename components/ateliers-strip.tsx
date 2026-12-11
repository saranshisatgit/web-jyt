'use client'

import { useWebsites } from '@/lib/marketing-data'

/**
 * "Ateliers on Luna" — the live partner stores, by domain, as plain text.
 * Not links on purpose: this is proof that the stores exist, not a
 * directory to leave the page through. Same source as the footer list.
 *
 * Test and local domains (e2e seeds, *.test, localhost) are never shown.
 */
// Our own brand sites are not ateliers.
const OWN_DOMAINS = new Set(['jaalyantra.com', 'www.jaalyantra.com'])

const isPublicDomain = (d: string) =>
  !!d &&
  !OWN_DOMAINS.has(d) &&
  !/(\.test|\.local|\.localhost|localhost)$/i.test(d) &&
  !/^e2e[-.]/i.test(d)

export function AteliersStrip({ label }: { label: string }) {
  const { data } = useWebsites()
  const domains = Array.from(
    new Set((data?.websites ?? []).map((w) => (w.domain || '').trim().toLowerCase()).filter(isPublicDomain))
  )
  if (!domains.length) return null
  // Doubled so the marquee can loop without a gap.
  const loop = [...domains, ...domains]
  return (
    <section className="ateliers-strip" id="ateliers" aria-label={label}>
      <div className="wrap ateliers-head">
        <span className="eyebrow">{label}</span>
        <span className="ateliers-count">{domains.length} live</span>
      </div>
      <div className="ateliers-track" aria-hidden={false}>
        <ul className="ateliers-row">
          {loop.map((d, i) => (
            <li key={`${d}-${i}`} aria-hidden={i >= domains.length}>
              {d}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
