import fs from 'node:fs'
import path from 'node:path'
import { Marked, type Tokens } from 'marked'

// #2722 — the public guides, moved off docs.jaalyantra.com (Docusaurus) onto
// the site at /docs. Source files live in content/docs and keep the same
// paths, so docs.jaalyantra.com/<path> → jaalyantra.com/<path> is a plain
// host redirect. Only checked, public guides belong in content/docs: the
// internal notes stay in the platform repo.

const ROOT = path.join(process.cwd(), 'content', 'docs')

export type DocMeta = {
  /** URL path segments under /docs, e.g. ['guides', 'inventory', 'lending-material-to-a-run'] */
  slug: string[]
  href: string
  title: string
  label: string
  position: number
  description: string
  section: string | null
}

export type DocSection = { key: string; label: string; description: string; position: number; docs: DocMeta[] }

export type DocHeading = { id: string; text: string; depth: number }

export type Doc = DocMeta & { html: string; headings: DocHeading[] }

type Frontmatter = Record<string, string>

function parseFrontmatter(raw: string): { data: Frontmatter; body: string } {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!m) return { data: {}, body: raw }
  const data: Frontmatter = {}
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/)
    if (kv) data[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '')
  }
  return { data, body: raw.slice(m[0].length) }
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    return e.isDirectory() ? walk(p) : e.name.endsWith('.md') ? [p] : []
  })
}

function firstParagraph(body: string): string {
  const para = body
    .replace(/^#.*$/gm, '')
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .find((s) => s && !s.startsWith(':::') && !s.startsWith('---') && !s.startsWith('|') && !s.startsWith('!['))
  return (para || '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`>]/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 180)
}

function slugFor(file: string, data: Frontmatter): string[] {
  if (data.slug === '/') return []
  const rel = path.relative(ROOT, file).replace(/\.md$/, '')
  return rel.split(path.sep)
}

function readCategory(dir: string): { label: string; position: number; description: string } {
  const f = path.join(dir, '_category_.json')
  const name = path.basename(dir)
  try {
    const j = JSON.parse(fs.readFileSync(f, 'utf8'))
    return { label: j.label ?? name, position: j.position ?? 99, description: j.link?.description ?? '' }
  } catch {
    return { label: name, position: 99, description: '' }
  }
}

function metaFor(file: string): DocMeta & { body: string } {
  const { data, body } = parseFrontmatter(fs.readFileSync(file, 'utf8'))
  const slug = slugFor(file, data)
  const h1 = body.match(/^#\s+(.+)$/m)?.[1]
  const title = data.title || h1 || slug[slug.length - 1] || 'Docs'
  const rel = path.relative(ROOT, path.dirname(file)).split(path.sep)
  const section = rel.length >= 2 && rel[0] === 'guides' ? rel[1] : null
  return {
    slug,
    href: '/docs' + (slug.length ? '/' + slug.join('/') : ''),
    title,
    label: data.sidebar_label || title,
    position: Number(data.sidebar_position ?? 99),
    description: data.description || firstParagraph(body),
    section,
    body,
  }
}

let cache: (DocMeta & { body: string })[] | null = null
function all() {
  if (cache && process.env.NODE_ENV === 'production') return cache
  cache = walk(ROOT).map(metaFor)
  return cache
}

export function listDocs(): DocMeta[] {
  return all().map((d) => {
    const { body, ...m } = d
    void body
    return m
  })
}

export function docSections(): DocSection[] {
  const groups = new Map<string, DocSection>()
  for (const d of listDocs()) {
    if (!d.section) continue
    if (!groups.has(d.section)) {
      const c = readCategory(path.join(ROOT, 'guides', d.section))
      groups.set(d.section, { key: d.section, ...c, docs: [] })
    }
    groups.get(d.section)!.docs.push(d)
  }
  return [...groups.values()]
    .map((g) => ({ ...g, docs: g.docs.sort((a, b) => a.position - b.position || a.label.localeCompare(b.label)) }))
    .sort((a, b) => a.position - b.position || a.label.localeCompare(b.label))
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~]/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s/g, '-')

const ADMONITION_LABEL: Record<string, string> = {
  note: 'Note',
  info: 'Good to know',
  tip: 'Tip',
  warning: 'Watch out',
  caution: 'Watch out',
  danger: 'Stop',
}

/**
 * Resolve a link written for Docusaurus. Internal links to a guide that is
 * not published here (implementation notes, etc.) come back null and are
 * rendered as plain text, so the public site never links into a 404.
 */
function resolveHref(href: string, fromSlug: string[], known: Set<string>): string | null {
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return href
  const [p, hash] = href.split('#')
  let target: string
  if (p.startsWith('/docs/')) target = p
  else if (p.startsWith('/')) return known.has(p) ? p : null
  else {
    const dir = fromSlug.slice(0, -1)
    const parts = [...dir]
    for (const seg of p.replace(/\.mdx?$/, '').split('/')) {
      if (seg === '..') parts.pop()
      else if (seg && seg !== '.') parts.push(seg)
    }
    target = '/docs/' + parts.join('/')
  }
  target = target.replace(/\.mdx?$/, '').replace(/\/$/, '')
  if (target === '/docs/intro' || target === '/docs/guides/intro') target = '/docs'
  if (!known.has(target)) return null
  return hash ? `${target}#${hash}` : target
}

function render(body: string, fromSlug: string[]): { html: string; headings: DocHeading[] } {
  const known = new Set(listDocs().map((d) => d.href))
  const headings: DocHeading[] = []
  const seen = new Map<string, number>()

  const md = new Marked({ gfm: true })
  md.use({
    renderer: {
      heading(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, t: Tokens.Heading) {
        const text = this.parser.parseInline(t.tokens)
        let id = slugify(t.text)
        const n = seen.get(id) ?? 0
        seen.set(id, n + 1)
        if (n) id = `${id}-${n}`
        if (t.depth === 2 || t.depth === 3) headings.push({ id, text: text.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'), depth: t.depth })
        return `<h${t.depth} id="${id}"><a class="doc-anchor" href="#${id}" aria-hidden="true">#</a>${text}</h${t.depth}>\n`
      },
      link(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, t: Tokens.Link) {
        const text = this.parser.parseInline(t.tokens)
        const href = resolveHref(t.href, fromSlug, known)
        if (!href) return `<span>${text}</span>`
        const ext = /^https?:/.test(href)
        return `<a href="${href}"${ext ? ' target="_blank" rel="noreferrer"' : ''}>${text}</a>`
      },
      image(t: Tokens.Image) {
        const src = t.href.startsWith('/img/') ? '/docs-img/' + t.href.slice('/img/'.length) : t.href
        return `<figure class="doc-figure"><img src="${src}" alt="${t.text}" loading="lazy" />${t.text ? `<figcaption>${t.text}</figcaption>` : ''}</figure>`
      },
      table(this: unknown, t: Tokens.Table) {
        // default table, wrapped so wide ones scroll on a phone
        const head = t.header.map((c) => `<th>${md.parseInline(c.text)}</th>`).join('')
        const rows = t.rows.map((r) => `<tr>${r.map((c) => `<td>${md.parseInline(c.text)}</td>`).join('')}</tr>`).join('')
        return `<div class="doc-table"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>\n`
      },
    },
  })

  // Docusaurus admonitions (:::tip Title … :::) → callout blocks. Rendered
  // inner-first so markdown inside a callout still works.
  const withCallouts = body.replace(
    /^:::(note|info|tip|warning|caution|danger)[ \t]*(.*)\n([\s\S]*?)^:::[ \t]*$/gm,
    (_m, kind: string, title: string, inner: string) => {
      const label = title.trim() ? md.parseInline(title.trim()) : ADMONITION_LABEL[kind]
      return `<aside class="doc-callout doc-callout--${kind}"><p class="doc-callout-title">${label}</p>${md.parse(inner)}</aside>\n`
    },
  )

  // the page renders its own title; drop a leading "# Title" line
  const html = md.parse(withCallouts.replace(/^\s*#\s+.+\n/, '')) as string
  return { html, headings }
}

export function getDoc(slug: string[]): Doc | null {
  const m = all().find((d) => d.slug.join('/') === slug.join('/'))
  if (!m) return null
  const { body, ...meta } = m
  return { ...meta, ...render(body, m.slug.length ? m.slug : ['intro']) }
}

/** previous / next inside the reading order of the sidebar */
export function neighbours(href: string): { prev: DocMeta | null; next: DocMeta | null } {
  const order = docSections().flatMap((s) => s.docs)
  const i = order.findIndex((d) => d.href === href)
  return { prev: i > 0 ? order[i - 1] : null, next: i >= 0 && i < order.length - 1 ? order[i + 1] : null }
}
