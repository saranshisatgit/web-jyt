import type { Metadata } from 'next'
import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { DocsSidebar } from '@/components/docs-sidebar'
import { docSections } from '@/lib/docs'

export const metadata: Metadata = {
  title: 'Guides',
  description: 'How-to guides for partners and our team: getting paid, products, your store, inventory and more.',
  alternates: { canonical: '/docs' },
}

// #2722 — the guides that used to live on docs.jaalyantra.com.
export default function DocsIndexPage() {
  const sections = docSections()
  return (
    <main className="doc-page">
      <Navbar />
      <section className="kt-hero compact">
        <div className="container">
          <span className="kt-eyebrow">
            <span className="dot" aria-hidden />
            Guides
          </span>
          <h1 className="kt-display l" style={{ marginTop: 20, marginBottom: 16 }}>
            How to use <em>Luna</em>
          </h1>
          <p className="muted" style={{ fontSize: 18, maxWidth: 620, lineHeight: 1.45, margin: 0 }}>
            Step-by-step guides for partners and for our team: getting paid, adding products, your store, and moving
            material.
          </p>
        </div>
      </section>
      <div className="container doc-shell doc-shell--index">
        <DocsSidebar sections={sections} current="/docs" />
        <div className="doc-index">
          {sections.map((s) => (
            <section key={s.key} className="doc-index-group" id={s.key}>
              <h2>{s.label}</h2>
              {s.description && <p className="doc-index-desc">{s.description}</p>}
              <div className="doc-index-cards">
                {s.docs.map((d) => (
                  <Link key={d.href} href={d.href} className="doc-card">
                    <span className="doc-card-title">{d.title}</span>
                    {d.description && <span className="doc-card-desc">{d.description}</span>}
                    <span className="doc-card-arrow" aria-hidden>
                      Read →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
