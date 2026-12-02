import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { DocsSidebar } from '@/components/docs-sidebar'
import { docSections, getDoc, listDocs, neighbours } from '@/lib/docs'

type Params = Promise<{ slug: string[] }>

export function generateStaticParams() {
  return listDocs()
    .filter((d) => d.slug.length)
    .map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const doc = getDoc((await params).slug)
  if (!doc) return { title: 'Guide not found' }
  return { title: doc.title, description: doc.description || undefined, alternates: { canonical: doc.href } }
}

export default async function DocPage({ params }: { params: Params }) {
  const doc = getDoc((await params).slug)
  if (!doc) notFound()
  const sections = docSections()
  const section = sections.find((s) => s.key === doc.section)
  const { prev, next } = neighbours(doc.href)

  return (
    <main className="doc-page">
      <Navbar />
      <div className="container doc-shell">
        <DocsSidebar sections={sections} current={doc.href} />
        <article className="doc-article">
          <nav className="doc-crumbs" aria-label="Breadcrumb">
            <Link href="/docs">Guides</Link>
            {section && (
              <>
                <span aria-hidden>/</span>
                <Link href={`/docs#${section.key}`}>{section.label}</Link>
              </>
            )}
          </nav>
          <h1 className="kt-display m doc-title">{doc.title}</h1>
          <div className="doc-prose" dangerouslySetInnerHTML={{ __html: doc.html }} />
          <nav className="doc-pager" aria-label="More guides">
            {prev ? (
              <Link href={prev.href} className="doc-pager-link">
                <span>Previous</span>
                {prev.label}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={next.href} className="doc-pager-link doc-pager-next">
                <span>Next</span>
                {next.label}
              </Link>
            )}
          </nav>
        </article>
        {doc.headings.length > 2 && (
          <aside className="doc-toc" aria-label="On this page">
            <p className="doc-nav-label">On this page</p>
            <ul>
              {doc.headings.map((h) => (
                <li key={h.id} className={h.depth === 3 ? 'is-sub' : undefined}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </main>
  )
}
