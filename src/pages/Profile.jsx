import { useParams } from 'react-router-dom'
import { FileText } from 'lucide-react'
import { Avatar, Card } from '@/components/ui'
import { RoleBadge } from '@/components/common/RoleBadge'
import { EmptyState, ErrorState, ListSkeleton, QueryState } from '@/components/common/States'
import { PostCard } from '@/components/posts/PostCard'
import { useProfile } from '@/hooks/useProfiles'
import { useUserPosts } from '@/hooks/usePosts'
import { shortDate } from '@/lib/format'

export default function Profile() {
  const { username } = useParams()
  const profileQuery = useProfile(username)
  const profile = profileQuery.data
  const postsQuery = useUserPosts(profile?.id)

  if (profileQuery.isLoading) return <ListSkeleton rows={2} />
  if (profileQuery.isError) return <ErrorState error={profileQuery.error} />

  return (
    <div className="space-y-6">
      <Card padding="lg" variant={profile.role === 'admin' ? 'highlight' : 'glass'} className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <Avatar name={profile.full_name || profile.username} src={profile.avatar_url} size="lg" isAdmin={profile.role === 'admin'} />
        <div>
          <h1 className="text-2xl font-bold">{profile.full_name || profile.username}</h1>
          <p className="text-sm text-ink-400">@{profile.username} · joined {shortDate(profile.created_at)}</p>
          <div className="mt-2"><RoleBadge profile={profile} compact /></div>
        </div>
      </Card>
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-300">Posts</h2>
        <QueryState query={postsQuery} empty={<EmptyState icon={FileText} title="No posts yet" />}>
          {(posts) => <div className="space-y-3">{posts.map((p) => <PostCard key={p.id} post={p} showClub />)}</div>}
        </QueryState>
      </div>
    </div>
  )
}
