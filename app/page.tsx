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
  const [journal, cardPhotos] = await Promise.all([
    getLatestJournalPost(),
    getHeroCardPhotos(content.hero.cardPhotos?.album_id),
  ])
  return <VessaHome content={content} journal={journal} cardPhotos={cardPhotos} />
}
