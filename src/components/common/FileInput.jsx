import { useRef } from 'react'
import { Paperclip, X } from 'lucide-react'
import { ACCEPTED_FILES, MAX_FILE_MB } from '@/services/storage'

// Controlled file picker: value = File | null
export function FileInput({ value, onChange }) {
  const ref = useRef(null)
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className="inline-flex items-center gap-2 rounded-xl border border-dashed border-white/15 px-3 py-2 text-sm text-ink-300 transition hover:border-brand-400/50 hover:text-brand-300"
      >
        <Paperclip className="h-4 w-4" />
        {value ? 'Change file' : 'Attach file'}
      </button>
      {value ? (
        <span className="flex min-w-0 items-center gap-1 text-xs text-ink-300">
          <span className="truncate">{value.name}</span>
          <button type="button" onClick={() => onChange(null)} aria-label="Remove file" className="text-ink-500 hover:text-danger-400">
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      ) : (
        <span className="text-xs text-ink-500">Image or document, max {MAX_FILE_MB} MB</span>
      )}
      <input ref={ref} type="file" accept={ACCEPTED_FILES} hidden onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
    </div>
  )
}
