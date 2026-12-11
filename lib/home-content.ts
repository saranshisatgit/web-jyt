import { localize, sectionOverlay, withoutI18n } from '@/lib/home-i18n'
import homeBlocks from '@/data/home-blocks.json'
import { getMainImageUrl } from '@/types/blog'

/**
 * The home page's content, read from the backend blocks of the jaalyantra.com
 * "home" page, section by section, with data/home-blocks.json as the
 * fallback.
 *
 * Each section is one block, found by NAME (most ride the generic "Feature"
 * type, so the name is what tells them apart). A section's block is used only
 * when its content has every top-level key the JSON section has: a missing,
 * half-edited or old-shaped block (prod's Hero held a different shape until
 * re-pushed) falls back to the JSON for that one section instead of breaking
 * the page. scripts/push-home-blocks.mjs writes the same names and shapes.
 */
export type HomeContent = typeof homeBlocks
type SectionKey = keyof HomeContent
export type HomeSource = 'cms' | 'json'

type Block = { name?: string; type?: string; content?: any; status?: string }

/** Section key → block name, and how the block wraps the section. */
const SECTIONS: Array<{ key: SectionKey; name: string; wrap?: 'steps' | 'items' }> = [
  { key: 'hero', name: 'Hero Section' },
  { key: 'problem', name: 'Problem Section' },
  { key: 'features', name: 'Features Section' },
  { key: 'trace', name: 'Trace Section' },
  { key: 'how', name: 'HowItWorks Section' },
  { key: 'bento', name: 'Bento Section' },
  { key: 'brands', name: 'Testimonials Section' },
  { key: 'pricing', name: 'Pricing Section' },
  { key: 'capture', name: 'Capture Section' },
  { key: 'faq', name: 'Faq Section' },
  { key: 'plate', name: 'Plate Section' },
  { key: 'journey', name: 'Journey Section', wrap: 'steps' },
  { key: 'megaMenu', name: 'MegaMenu Section', wrap: 'items' },
  { key: 'aboutMenu', name: 'AboutMenu Section', wrap: 'items' },
  { key: 'pixelation', name: 'Pixelation Section' },
]

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** True when `cms` has the same kind of value as `json`, and every key an object in json has. */
function sameShape(json: unknown, cms: unknown): boolean {
  if (Array.isArray(json)) return Array.isArray(cms) && cms.length > 0
  if (isObject(json)) return isObject(cms) && Object.keys(json).every((k) => k in cms)
  return typeof cms === typeof json
}

/**
 * The CMS stores testimonials as { name, quote, subtitle } (what the backend's
 * Testimonial block uses); the page reads { brand, quote, role }.
 */
function readBrands(content: any): HomeContent['brands'] | null {
  if (!isObject(content) || !Array.isArray(content.testimonials) || !content.testimonials.length) return null
  return {
    ...homeBlocks.brands,
    ...content,
    ...(typeof content.title === 'string' ? { title: content.title } : {}),
    ...(typeof content.eyebrow === 'string' ? { eyebrow: content.eyebrow } : {}),
    testimonials: content.testimonials.map((t: any) => ({
      brand: t.brand ?? t.name ?? '',
      quote: t.quote ?? '',
      role: t.role ?? t.subtitle ?? '',
    })),
  }
}

const HOME_DOMAIN = process.env.HOME_CMS_DOMAIN || 'jaalyantra.com'
const HOME_SLUG = 'home'

async function fetchHomeBlocks(): Promise<Block[] | null> {
  const api = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000/web').replace(/\/$/, '')
  try {
    const res = await fetch(`${api}/website/${HOME_DOMAIN}/${HOME_SLUG}`, {
      // Fresh in dev so a block edit shows on reload; an hour in production,
      // or sooner via revalidateTag('page-home').
      ...(process.env.NODE_ENV === 'development'
        ? { cache: 'no-store' as RequestCache }
        : { next: { revalidate: 3600, tags: ['page-home'] } }),
    })
    if (!res.ok) return null
    const page = await res.json()
    return Array.isArray(page?.blocks) ? page.blocks : null
  } catch {
    return null
  }
}

/**
 * The home sections, in `locale` when a translation exists (lib/home-i18n.ts).
 * English locales, or none, get the English text.
 */
export async function getHomeContent(
  locale?: string
): Promise<{ content: HomeContent; sources: Record<string, HomeSource> }> {
  const blocks = await fetchHomeBlocks()
  // Hidden blocks fall back to the JSON (the public route does not filter them yet).
  const byName = new Map(
    (blocks ?? []).filter((b) => b?.name && b.status !== 'Inactive' && b.status !== 'Draft').map((b) => [b.name!, b])
  )

  const content = { ...homeBlocks } as HomeContent
  const sources: Record<string, HomeSource> = {}

  for (const s of SECTIONS) {
    const block = byName.get(s.name)
    let value: unknown = null
    if (block) {
      if (s.key === 'brands') value = readBrands(block.content)
      else {
        const raw = s.wrap ? block.content?.[s.wrap] : block.content
        value = sameShape(homeBlocks[s.key], raw) ? raw : null
      }
    }
    if (value) {
      ;(content as any)[s.key] = value
      sources[s.key] = 'cms'
    } else {
      sources[s.key] = 'json'
    }
    const english = (content as any)[s.key]
    const overlay = locale ? sectionOverlay(locale, s.key, block?.content?.i18n) : undefined
    ;(content as any)[s.key] = withoutI18n(localize(english, overlay))
  }

  if (process.env.NODE_ENV === 'development') {
    const json = Object.entries(sources).filter(([, v]) => v === 'json').map(([k]) => k)
    console.log(`[home] ${blocks ? `${blocks.length} CMS blocks` : 'CMS unreachable'}; from JSON: ${json.join(', ') || 'none'}`)
  }
  return { content, sources }
}

export type JournalTeaser = { title: string; href: string; image?: string; category?: string; date?: string }

/**
 * The newest Journal post, for the hero's journal card. JOURNAL_API_URL lets
 * a local preview read the live Journal while the rest reads the local
 * backend; it defaults to NEXT_PUBLIC_API_URL.
 */
export async function getLatestJournalPost(): Promise<JournalTeaser | null> {
  const api = (process.env.JOURNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000/web').replace(/\/$/, '')
  try {
    const res = await fetch(`${api}/website/${HOME_DOMAIN}/blogs?limit=1`, {
      ...(process.env.NODE_ENV === 'development'
        ? { cache: 'no-store' as RequestCache }
        : { next: { revalidate: 1800, tags: ['blogs'] } }),
    })
    if (!res.ok) return null
    const body = await res.json()
    const post = (Array.isArray(body) ? body : body?.data)?.[0]
    if (!post?.slug || !post?.title) return null
    return {
      title: post.title,
      href: `/blog/${post.slug}`,
      image: getMainImageUrl(post) || undefined,
      category: post.public_metadata?.category || undefined,
      date: post.published_at || undefined,
    }
  } catch {
    return null
  }
}

/**
 * Background photos for the hero cards: public images from the media-library
 * album (or folder) the Hero block names in `cardPhotos.album_id`. The seed
 * is the day, so the set is stable through a day and changes the next.
 * MEDIA_API_URL lets a local preview read the live library.
 */
export async function getHeroCardPhotos(albumId: string | undefined, count = 8): Promise<string[]> {
  if (!albumId) return []
  const api = (process.env.MEDIA_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000/web').replace(/\/$/, '')
  const seed = new Date().toISOString().slice(0, 10)
  // a few spares: the same picture is often uploaded twice under two names
  const qs = new URLSearchParams({ album_id: albumId, type: 'image', limit: String(Math.min(count + 6, 100)), random: 'true', seed })
  try {
    const res = await fetch(`${api}/media?${qs}`, {
      ...(process.env.NODE_ENV === 'development'
        ? { cache: 'no-store' as RequestCache }
        : { next: { revalidate: 3600, tags: ['page-home'] } }),
    })
    if (!res.ok) return []
    const body = await res.json()
    const seen = new Set<string>()
    return (body?.medias ?? [])
      .filter((m: any) => typeof m?.file_path === 'string' && /^image\/(jpe?g|webp|png)$/i.test(m.mime_type || 'image/jpeg'))
      .filter((m: any) => {
        // same size + same base name = the same picture uploaded twice
        const base = String(m.file_path).split('/').pop()!.replace(/-[0-9A-Z]{26}(?=\.)/, '').replace(/-[0-9a-f]{16}(?=\.)/, '')
        const key = m.filesize ? `size:${m.filesize}` : `name:${base}`
        if (seen.has(key) || seen.has(`name:${base}`)) return false
        seen.add(key)
        seen.add(`name:${base}`)
        return true
      })
      .slice(0, count)
      .map((m: any) => cardPhotoUrl(m.file_path))
  } catch {
    return []
  }
}

/** A card-sized copy via Cloudflare image resizing, for our own media host. */
function cardPhotoUrl(raw: string): string {
  try {
    const u = new URL(raw)
    if (u.hostname !== 'automatic.jaalyantra.com' || u.pathname.startsWith('/cdn-cgi/')) return raw
    return `${u.origin}/cdn-cgi/image/width=900,quality=70,fit=cover,format=auto${u.pathname}`
  } catch {
    return raw
  }
}

/** How many album photos the panels layout will use. */
export function featuresPhotoCount(features: HomeContent['features']): number {
  const own = (x: unknown) => !!(x as Record<string, any>)?.photo
  return (features.groups ?? []).filter((g) => !own(g)).length + (features.spotlight ?? []).filter((s) => !own(s)).length
}
