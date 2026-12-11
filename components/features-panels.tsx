'use client'

import '@/styles/features-panels.css'

import type { CSSProperties } from 'react'
import type { HomeContent } from '@/lib/home-content'

/**
 * The features band, photo-led: the two groups ("Make your range", "Run
 * your store") as big panels with a photo on top and their four features
 * under it, then the four headline features as small cards with a faded
 * photo behind. A group's or feature's own `photo` wins; the rest come, in
 * order, from the media-library album the block names.
 */
type Features = HomeContent['features']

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
            <div className="fp-panel-media">{groupPhotos[i] ? <img src={groupPhotos[i]} alt="" loading="lazy" /> : null}</div>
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
            <h3>{f.title}</h3>
            <p>{f.line}</p>
          </li>
        ))}
      </ul>
    </>
  )
}

