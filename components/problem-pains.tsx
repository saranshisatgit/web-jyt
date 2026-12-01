'use client'

import { useEffect, useId, useRef, useState } from 'react'

type Pain = { line: string; example: string }

/**
 * The problem section's pain lines, each with a "For example" use case.
 *
 * Desktop: the example opens on hover or keyboard focus, beside the line.
 * Touch: hover does not exist, so a tap opens it right UNDER the line (it is
 * part of the flow, not a floating tooltip that can run off a 390px screen).
 * Escape or a tap elsewhere closes it. One open at a time.
 */
export function ProblemPains({ pains, exampleLabel }: { pains: Pain[]; exampleLabel: string }) {
  const [open, setOpen] = useState<number | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const baseId = useId()

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    const onDown = (e: PointerEvent) => {
      if (!listRef.current?.contains(e.target as Node)) setOpen(null)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  // Hover is only a real gesture with a fine pointer; on touch it fires on
  // tap and would fight the click toggle.
  const canHover = () =>
    typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

  return (
    <ul className="problem-pains" ref={listRef}>
      {pains.map((pain, i) => {
        const isOpen = open === i
        const tipId = `${baseId}-tip-${i}`
        return (
          <li
            key={pain.line}
            className={isOpen ? 'is-open' : undefined}
            onMouseEnter={() => canHover() && setOpen(i)}
            onMouseLeave={() => canHover() && setOpen((cur) => (cur === i ? null : cur))}
          >
            <button
              type="button"
              className="problem-pain"
              aria-expanded={isOpen}
              aria-describedby={isOpen ? tipId : undefined}
              onClick={() => setOpen((cur) => (cur === i ? null : i))}
              onFocus={() => canHover() && setOpen(i)}
            >
              <span className="problem-n" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="problem-pain-line">{pain.line}</span>
              <span className="problem-pain-i" aria-hidden>
                i
              </span>
            </button>
            <div className="problem-tip" id={tipId} role="tooltip" hidden={!isOpen}>
              <span className="problem-tip-label">{exampleLabel}</span>
              <p>{pain.example}</p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
