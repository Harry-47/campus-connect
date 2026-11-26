import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowUp, RotateCcw, Sparkles, X } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAssistant } from '@/hooks/useAssistant'
import { Markdown } from '@/lib/markdown'
import { cn } from '@/lib/utils'

const STARTERS = {
  student: ['How do I join a club?', 'Which clubs should I join?', 'What events are coming up?'],
  admin: ['How do I assign a moderator?', 'Which clubs have no moderator?', 'How do I create an event?'],
}

function SuggestionChips({ items, onPick, disabled }) {
  if (!items?.length) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <button
          key={s}
          disabled={disabled}
          onClick={() => onPick(s)}
          className="rounded-full border border-brand-400/25 bg-brand-500/10 px-3 py-1 text-xs text-brand-200 transition hover:border-brand-400/50 hover:bg-brand-500/20 disabled:opacity-50"
        >
          {s}
        </button>
      ))}
    </div>
  )
}

function Message({ message, onNavigate }) {
  const mine = message.role === 'user'
  return (
    <div className={cn('flex gap-2', mine && 'justify-end')}>
      {!mine && (
        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold-metal text-ink-950">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
      )}
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
          mine ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md border border-white/10 bg-white/[0.05] text-ink-200',
          message.error && 'border-danger-400/30 bg-danger-500/10 text-danger-400',
        )}
      >
        {mine ? message.text : <Markdown text={message.text} onNavigate={onNavigate} />}
      </div>
    </div>
  )
}

// Floating "Campus Assistant" chat, available on every signed-in page.
export function AssistantWidget() {
  const { profile, isAdmin } = useAuth()
  const { messages, ask, clear, isThinking } = useAssistant()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)

  // Auto-open once per browser session, ~3.5s after landing on the home page.
  const { pathname } = useLocation()
  useEffect(() => {
    if (pathname !== '/home') return
    try {
      if (sessionStorage.getItem('cc-assistant-intro')) return
    } catch { /* storage blocked */ }
    const t = setTimeout(() => {
      setOpen(true)
      try { sessionStorage.setItem('cc-assistant-intro', '1') } catch { /* ignore */ }
    }, 3500)
    return () => clearTimeout(t)
  }, [pathname])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isThinking, open])

  const send = (text) => {
    ask(text)
    setInput('')
  }
  const lastSuggestions = [...messages].reverse().find((m) => m.role === 'assistant' && !m.error)?.suggestions
  const firstName = (profile?.full_name || '').split(' ').find((w) => !w.endsWith('.')) || 'there'

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close assistant' : 'Open Campus Assistant'}
        className="group fixed bottom-24 right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-gold-metal pl-4 pr-5 font-semibold text-ink-950 shadow-[0_12px_36px_-6px_var(--color-gold-500)] ring-2 ring-gold-200/60 transition hover:scale-105 active:scale-95 lg:bottom-6 lg:right-6"
      >
        {!open && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-gold-400/40" />}
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        <span className="text-sm">{open ? 'Close' : 'Ask AI'}</span>
      </button>

      {open && (
        <section
          aria-label="Campus Assistant"
          className="glass-strong fixed inset-x-3 bottom-40 top-20 z-40 flex flex-col overflow-hidden rounded-3xl sm:inset-x-auto sm:right-6 sm:top-auto sm:h-[min(36rem,calc(100vh-9rem))] sm:w-[25rem] lg:bottom-24"
        >
          <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-metal text-ink-950"><Sparkles className="h-4 w-4" /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold">Campus Assistant</h2>
              <p className="text-[11px] text-ink-400">Ask anything about Campus Connect · powered by Gemini</p>
            </div>
            {messages.length > 0 && (
              <button onClick={clear} aria-label="New chat" title="New chat" className="rounded-lg p-1.5 text-ink-400 hover:bg-white/10 hover:text-ink-100">
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </header>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <div className="space-y-3">
                <Message
                  message={{
                    role: 'assistant',
                    text: `Hi ${firstName}! I know how everything on **Campus Connect** works, plus the latest clubs, events and announcements. What would you like to know?`,
                  }}
                  onNavigate={() => setOpen(false)}
                />
                <div className="pl-9">
                  <SuggestionChips items={STARTERS[isAdmin ? 'admin' : 'student']} onPick={send} disabled={isThinking} />
                </div>
              </div>
            )}
            {messages.map((m, i) => <Message key={i} message={m} onNavigate={() => setOpen(false)} />)}
            {isThinking && (
              <div className="flex items-center gap-2 pl-9 text-xs text-ink-400">
                <span className="flex gap-1">
                  {[0, 150, 300].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold-400" style={{ animationDelay: `${d}ms` }} />)}
                </span>
                Thinking…
              </div>
            )}
            {!isThinking && lastSuggestions?.length > 0 && (
              <div className="pl-9"><SuggestionChips items={lastSuggestions} onPick={send} /></div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex items-end gap-2 border-t border-white/10 p-3"
          >
            <textarea
              rows={1}
              value={input}
              maxLength={500}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send(input)
                }
              }}
              placeholder="Ask how to do something…"
              className="max-h-28 flex-1 resize-none rounded-xl border border-white/10 bg-ink-950/50 px-3 py-2.5 text-sm text-ink-50 placeholder:text-ink-500 focus:border-brand-400/70 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isThinking}
              aria-label="Send"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-500 disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </>
  )
}
