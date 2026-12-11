'use client'

import '@/styles/brand-stores.css'

import { ArrowUpRightMini } from '@medusajs/icons'
import { useWebsites } from '@/lib/marketing-data'

/**
 * "Partners on Luna": real partner stores, each as its live storefront in a
 * browser frame with the partner's name, what they make and where. Below
 * them, every other live store by name (from the same websites feed the
 * footer uses), minus test domains and anything in `hideDomains`.
 */
export type BrandStore = { name: string; line?: string; where?: string; domain: string; screenshot?: string }

const isPublicDomain = (d: string) =>
  !!d && !/(\.test|\.local|\.localhost|localhost)$/i.test(d) && !/^e2e[-.]/i.test(d)

export function BrandStores({
  stores,
  moreLabel,
  hideDomains = [],
}: {
  stores: BrandStore[]
  moreLabel?: string
  hideDomains?: string[]
}) {
  const { data } = useWebsites()
  const skip = new Set([...hideDomains, ...stores.map((s) => s.domain)].map((d) => d.toLowerCase()))
  const seen = new Set<string>()
  const others = (data?.websites ?? []).filter((w) => {
    const d = (w.domain || '').trim().toLowerCase()
    if (!isPublicDomain(d) || skip.has(d) || seen.has(d)) return false
    seen.add(d)
    return true
  })

  return (
    <div className="bs">
      <div className="bs-grid">
        {stores.map((s) => (
          <a className="bs-card" key={s.domain} href={`https://${s.domain}`} target="_blank" rel="noopener">
            <div className="bs-frame">
              <div className="bs-chrome" aria-hidden>
                <i />
                <i />
                <i />
                <span>{s.domain}</span>
              </div>
              <div className="bs-shot">{s.screenshot ? <img src={s.screenshot} alt={`${s.name} storefront`} loading="lazy" /> : null}</div>
            </div>
            <div className="bs-body">
              <div className="bs-name">
                <b>{s.name}</b>
                {s.where ? <span>{s.where}</span> : null}
              </div>
              {s.line ? <p>{s.line}</p> : null}
              <span className="bs-visit">
                Visit store <ArrowUpRightMini aria-hidden />
              </span>
            </div>
          </a>
        ))}
      </div>
      {others.length > 0 ? (
        <div className="bs-more">
          {moreLabel ? <span className="bs-more-label">{moreLabel}</span> : null}
          <ul>
            {others.map((w) => (
              <li key={w.id}>
                <a href={w.url} target="_blank" rel="noopener">
                  {w.name.trim()}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
