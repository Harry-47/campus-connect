import { Bookmark } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState, QueryState } from '@/components/common/States'
import { PostCard } from '@/components/posts/PostCard'
import { useBookmarks } from '@/hooks/usePosts'

export default function Bookmarks() {
  const query = useBookmarks()
  return (
    <>
      <PageHeader eyebrow="Library" title="Saved posts" description="Posts you bookmarked for later. Only you can see this list." />
      <QueryState query={query} empty={<EmptyState icon={Bookmark} title="No saved posts" description="Tap Save on any post to keep it here." />}>
        {(posts) => <div className="space-y-3">{posts.map((p) => <PostCard key={p.id} post={p} showClub />)}</div>}
      </QueryState>
    </>
  )
}
