import { useState } from 'react'
import { Megaphone, Plus } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState, QueryState } from '@/components/common/States'
import { AnnouncementCard } from '@/components/announcements/AnnouncementCard'
import { AnnouncementForm } from '@/components/announcements/AnnouncementForm'
import { Button } from '@/components/ui'
import { useAnnouncements, useDeleteAnnouncement } from '@/hooks/useAnnouncements'

export default function Announcements() {
  const { isAdmin } = useAuth()
  const query = useAnnouncements()
  const del = useDeleteAnnouncement()
  const [editing, setEditing] = useState(null) // null = closed, {} = new, object = edit

  const adminProps = isAdmin
    ? { onEdit: setEditing, onDelete: (a) => window.confirm(`Delete "${a.title}"?`) && del.mutate(a.id) }
    : {}

  return (
    <>
      <PageHeader
        eyebrow="Official"
        title="Department announcements"
        description="Notices from the HOD, Head CR and Head GR."
        actions={isAdmin && <Button variant="gold" onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New announcement</Button>}
      />
      <QueryState query={query} empty={<EmptyState icon={Megaphone} title="No announcements yet" description="Official notices will appear here." />}>
        {(rows) => (
          <div className="space-y-3">
            {rows.map((a) => <AnnouncementCard key={a.id} announcement={a} {...adminProps} />)}
          </div>
        )}
      </QueryState>
      {editing && <AnnouncementForm initial={editing.id ? editing : null} onClose={() => setEditing(null)} />}
    </>
  )
}
