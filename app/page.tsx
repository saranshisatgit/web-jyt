import { VessaHome } from '@/components/vessa-home'
import { getHeroCardPhotos, getHomeContent, getLatestJournalPost } from '@/lib/home-content'

/**
 * Home — the vessa-style landing. Its content is the jaalyantra.com "home"
 * page's backend blocks (edited in the admin), read here on the server with
 * data/home-blocks.json as the per-section fallback (lib/home-content.ts).
 * Refreshes hourly, or on revalidateTag('page-home').
 */
export const revalidate = 3600

export default async function HomePage() {
  const { content } = await getHomeContent()
  // Card photos: one fetch when the hero and the problem cards share an
  // album, split so no photo shows twice.
  const heroAlbum = content.hero.cardPhotos?.album_id
  const problemAlbum = content.problem.cardPhotos?.album_id
  const heroCount = content.hero.cards?.length ?? 4
  const shared = !!heroAlbum && heroAlbum === problemAlbum
  const [journal, heroPhotos, problemPhotos] = await Promise.all([
    getLatestJournalPost(),
    getHeroCardPhotos(heroAlbum, shared ? heroCount + (content.problem.answers?.length ?? 5) : heroCount),
    shared ? Promise.resolve(null) : getHeroCardPhotos(problemAlbum, content.problem.answers?.length ?? 5),
  ])
  return (
    <VessaHome
      content={content}
      journal={journal}
      cardPhotos={shared ? heroPhotos.slice(0, heroCount) : heroPhotos}
      problemPhotos={problemPhotos ?? heroPhotos.slice(heroCount)}
    />
  )
}
