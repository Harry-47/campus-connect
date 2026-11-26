import { ExternalLink, FileText, Link2 } from 'lucide-react'
import { isImageUrl } from '@/services/storage'

// Shows a link preview chip and/or an attachment (image inline, documents as a chip).
export function Attachment({ linkUrl, attachmentUrl, attachmentName }) {
  if (!linkUrl && !attachmentUrl) return null
  return (
    <div className="mt-3 space-y-2">
      {linkUrl && (
        <a
          href={linkUrl}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-2 rounded-xl border border-brand-400/20 bg-brand-500/5 px-3 py-2 text-sm text-brand-300 hover:bg-brand-500/10"
        >
          <Link2 className="h-4 w-4 shrink-0" />
          <span className="truncate">{linkUrl.replace(/^https?:\/\//, '')}</span>
          <ExternalLink className="ml-auto h-3.5 w-3.5 shrink-0" />
        </a>
      )}
      {attachmentUrl &&
        (isImageUrl(attachmentUrl) ? (
          <img src={attachmentUrl} alt={attachmentName || 'attachment'} className="max-h-96 w-full rounded-xl border border-white/10 object-cover" />
        ) : (
          <a
            href={attachmentUrl}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-ink-200 hover:bg-white/10"
          >
            <FileText className="h-4 w-4 shrink-0 text-gold-400" />
            <span className="truncate">{attachmentName || 'Attachment'}</span>
            <ExternalLink className="ml-auto h-3.5 w-3.5 shrink-0" />
          </a>
        ))}
    </div>
  )
}
