import { VessaHome } from '@/components/vessa-home'
import { featuresPhotoCount, getHeroCardPhotos, getHomeContent, getLatestJournalPost } from '@/lib/home-content'
import { requestLocale } from '@/lib/i18n/request-locale'

/**
 * Home — the vessa-style landing. Its content is the jaalyantra.com "home"
 * page's backend blocks (edited in the admin), read here on the server with
 * data/home-blocks.json as the per-section fallback (lib/home-content.ts).
 * Refreshes hourly, or on revalidateTag('page-home').
 */
export const revalidate = 3600

type PhotoSlot = 'hero' | 'problem' | 'features'

export default async function HomePage() {
  const { content } = await getHomeContent(await requestLocale())

  // Section photos from the media library: each section names an album and
  // needs N photos. Sections sharing an album share ONE fetch, handed out in
  // page order, so no photo shows twice on the page.
  const wants: Array<{ slot: PhotoSlot; album?: string; count: number }> = [
    { slot: 'hero', album: content.hero.cardPhotos?.album_id, count: content.hero.cards?.length ?? 4 },
    { slot: 'problem', album: content.problem.cardPhotos?.album_id, count: content.problem.answers?.length ?? 5 },
    { slot: 'features', album: content.features.cardPhotos?.album_id, count: featuresPhotoCount(content.features) },
  ]
  const albums = [...new Set(wants.map((w) => w.album).filter(Boolean) as string[])]
  const [journal, ...albumPhotos] = await Promise.all([
    getLatestJournalPost(),
    ...albums.map((a) => getHeroCardPhotos(a, wants.filter((w) => w.album === a).reduce((n, w) => n + w.count, 0))),
  ])
  const photos: Record<PhotoSlot, string[]> = { hero: [], problem: [], features: [] }
  albums.forEach((a, i) => {
    let at = 0
    for (const w of wants.filter((x) => x.album === a)) {
      photos[w.slot] = albumPhotos[i].slice(at, at + w.count)
      at += w.count
    }
  })

  return (
    <VessaHome
      content={content}
      journal={journal}
      cardPhotos={photos.hero}
      problemPhotos={photos.problem}
      featuresPhotos={photos.features}
    />
  )
}
