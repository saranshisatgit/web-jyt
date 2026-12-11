'use client'

import '@/styles/problem-cards.css'

import type { CSSProperties } from 'react'
import type { HomeContent } from '@/lib/home-content'

/**
 * The problem section as one grid of picture cards: each card pairs a pain
 * ("today", struck through) with the answer to it. Pains and answers pair by
 * position. Each card has a faded media-library photo behind it (an answer's
 * own `photo` wins over the album's).
 */
type Problem = HomeContent['problem']

export function ProblemCards({ problem, photos = [] }: { problem: Problem; photos?: string[] }) {
  const answers = problem.answers ?? []
  const opacity = problem.cardPhotos?.opacity
  return (
    <ol className="pc-grid">
      {answers.map((a, i) => {
        const pain = problem.pains?.[i]
        const photo = (a as Record<string, any>).photo || photos[i % Math.max(photos.length, 1)]
        return (
          <li key={a.title} className="pc-card">
            {photo ? (
              <img
                src={photo}
                alt=""
                aria-hidden
                loading="lazy"
                className="pc-photo"
                style={opacity != null ? ({ '--pc-photo-opacity': opacity } as CSSProperties) : undefined}
              />
            ) : null}
            <span className="pc-n" aria-hidden>
              {String(i + 1).padStart(2, '0')}
            </span>
            {pain ? (
              <p className="pc-pain">
                <span className="pc-today">{problem.todayLabel ?? 'Today'}</span>
                <s>{pain.line}</s>
              </p>
            ) : null}
            <div className="pc-answer">
              <h3>{a.title}</h3>
              <p>{a.line}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
