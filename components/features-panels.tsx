'use client'

import '@/styles/features-panels.css'

import type { CSSProperties } from 'react'
import type { HomeContent } from '@/lib/home-content'
import { FeatureMock, MOCK_KINDS, type MockKind } from '@/components/feature-mocks'

/**
 * The features band, photo-led: the two groups ("Make your range", "Run
 * your store") as big panels with a photo on top and their four features
 * under it, then the four headline features as small cards with a faded
 * photo behind. A group's or feature's own `photo` wins; the rest come, in
 * order, from the media-library album the block names.
 */
type Features = HomeContent['features']

/** A group's or feature's mockup: its own `mock`, else its key when that names one. */
function mockOf(x: unknown): MockKind | null {
  const r = x as Record<string, any>
  const k = r?.mock ?? r?.key
  return MOCK_KINDS.includes(k) ? (k as MockKind) : null
}

export function FeaturesPanels({ features, photos = [] }: { features: Features; photos?: string[] }) {
  const groups = features.groups ?? []
  const spotlight = features.spotlight ?? []
  // album photos go to whatever has no photo of its own, in order
  let next = 0
  const take = (own?: string) => own || photos[next++ % Math.max(photos.length, 1)]
  const groupPhotos = groups.map((g) => take((g as Record<string, any>).photo))
  const spotPhotos = spotlight.map((s) => take((s as Record<string, any>).photo))
  const opacity = features.cardPhotos?.opacity

  return (
    <>
      <div className="fp-panels">
        {groups.map((g, i) => (
          <article className="fp-panel" key={g.label}>
            <div className="fp-panel-media">
              {groupPhotos[i] ? <img src={groupPhotos[i]} alt="" loading="lazy" /> : null}
              {mockOf(g) ? <FeatureMock kind={mockOf(g)!} /> : null}
            </div>
            <div className="fp-panel-body">
              <h3 className="fp-panel-title">{g.label}</h3>
              <ul className="fp-items">
                {g.items.map((it) => (
                  <li key={it.title}>
                    <h4>{it.title}</h4>
                    <p>{it.line}</p>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <ul className="fp-spots">
        {spotlight.map((f, i) => (
          <li className="fp-spot" key={f.key}>
            {spotPhotos[i] ? (
              <img
                src={spotPhotos[i]}
                alt=""
                aria-hidden
                loading="lazy"
                className="fp-spot-photo"
                style={opacity != null ? ({ '--fp-photo-opacity': opacity } as CSSProperties) : undefined}
              />
            ) : null}
            {mockOf(f) ? <FeatureMock kind={mockOf(f)!} /> : null}
            <h3>{f.title}</h3>
            <p>{f.line}</p>
          </li>
        ))}
      </ul>
    </>
  )
}

