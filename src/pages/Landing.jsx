import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Megaphone, MessagesSquare, ShieldCheck, Users } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { buttonVariants, Card } from '@/components/ui'

const features = [
  { icon: Users, title: 'Topic clubs', text: 'Join Web Dev, AI, CP and more — or request a brand-new club.' },
  { icon: MessagesSquare, title: 'Club discussions', text: 'Posts, links, files, threaded replies and votes in every club.' },
  { icon: Megaphone, title: 'Official announcements', text: 'Straight from the HOD, Head CR and Head GR. Never miss a notice.' },
  { icon: CalendarDays, title: 'Event calendar', text: 'Workshops, defenses and talks — add them to your own calendar.' },
]

const roles = [
  { title: 'Students', text: 'Join clubs, post, comment, vote and request new clubs.' },
  { title: 'Moderators', text: 'Pin and remove content inside the clubs they are assigned to.' },
  { title: 'Admins', text: 'HOD, Head CR, Head GR approve clubs, assign moderators, publish news and events.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen px-4">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 py-5">
        <Logo />
        <div className="flex shrink-0 gap-1.5 sm:gap-2">
          <Link to="/login" className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'sm:h-10 sm:px-4 sm:text-sm' })}>Sign in</Link>
          <Link to="/signup" className={buttonVariants({ variant: 'primary', size: 'sm', className: 'sm:h-10 sm:px-4 sm:text-sm' })}>Join</Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl pb-16 pt-14 text-center md:pt-24">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-ink-300">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
          University of Sargodha · Department of Computer Science
        </span>
        <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] md:text-6xl">
          One home for every
          <br />
          <span className="bg-gradient-to-r from-brand-300 via-brand-400 to-brand-600 bg-clip-text text-transparent">CS conversation</span>
          <span className="text-gold-metal">.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-ink-300 md:text-lg">
          Clubs, discussions, official announcements and the department calendar — in one place, only for UOS CS students.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/signup" className={buttonVariants({ variant: 'primary', size: 'lg' })}>
            Join with your @uos.edu.pk email <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/login" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>I have an account</Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }) => (
          <Card key={title} variant="interactive" padding="lg">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/25">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold">{title}</h3>
            <p className="mt-1.5 text-sm text-ink-400">{text}</p>
          </Card>
        ))}
      </section>

      <section className="mx-auto max-w-6xl pb-20">
        <Card variant="highlight" padding="lg">
          <div className="flex items-center gap-2 text-gold-300">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-lg font-bold text-gold-metal">Built-in roles, enforced by the database</h2>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {roles.map((r) => (
              <div key={r.title} className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
                <h3 className="font-semibold">{r.title}</h3>
                <p className="mt-1 text-sm text-ink-400">{r.text}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <footer className="mx-auto max-w-6xl border-t border-white/5 py-6 text-center text-xs text-ink-500">
        Campus Connect · Department of Computer Science, University of Sargodha
      </footer>
    </div>
  )
}
