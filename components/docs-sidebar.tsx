import Link from 'next/link'
import type { DocSection } from '@/lib/docs'

// #2722 — guide navigation for /docs. Server-rendered; the current page is
// passed in, so there is no client JS. On a phone it folds into a <details>.
export function DocsSidebar({ sections, current }: { sections: DocSection[]; current?: string }) {
  const list = (
    <nav aria-label="Guides" className="doc-nav">
      <Link href="/docs" className={`doc-nav-home${current === '/docs' ? ' is-current' : ''}`}>
        All guides
      </Link>
      {sections.map((s) => (
        <div key={s.key} className="doc-nav-group">
          <p className="doc-nav-label">{s.label}</p>
          <ul>
            {s.docs.map((d) => (
              <li key={d.href}>
                <Link
                  href={d.href}
                  className={d.href === current ? 'is-current' : undefined}
                  aria-current={d.href === current ? 'page' : undefined}
                >
                  {d.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
  return (
    <aside className="doc-sidebar">
      <details className="doc-nav-mobile">
        <summary>Browse guides</summary>
        {list}
      </details>
      <div className="doc-nav-desktop">{list}</div>
    </aside>
  )
}
