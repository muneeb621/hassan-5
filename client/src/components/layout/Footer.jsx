import { Link } from 'react-router-dom';
import { Github, Instagram, Linkedin, Mail, Twitter } from 'lucide-react';
import Logo from '../ui/Logo';

const columns = [
  {
    title: 'Platform',
    links: [
      { label: 'Discover expos', to: '/expos' },
      { label: 'Exhibitor directory', to: '/exhibitors' },
      { label: 'For organizers', to: '/register' },
      { label: 'Attendee guide', to: '/register' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Why EventSphere', to: '/#why' },
      { label: 'Our story', to: '/#story' },
      { label: 'Careers', to: '/#why' },
      { label: 'Press kit', to: '/#why' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help center', to: '/app/support' },
      { label: 'Send feedback', to: '/app/support' },
      { label: 'Accessibility', to: '/#why' },
      { label: 'Privacy & consent', to: '/#why' },
    ],
  },
];

const socials = [
  { icon: Twitter, label: 'Twitter' },
  { icon: Instagram, label: 'Instagram' },
  { icon: Linkedin, label: 'LinkedIn' },
  { icon: Github, label: 'GitHub' },
];

export default function Footer() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-white/[0.07]">
      <div className="glow-orb -left-24 top-0 h-64 w-64 bg-violet-600/20" />
      <div className="section-shell relative py-14">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-500">
              The real-time operating system for modern expos. Discover, exhibit and connect —
              without the spreadsheets, PDFs and group chats.
            </p>
            <div className="mt-6 flex items-center gap-2">
              {socials.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  title={label}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition hover:border-white/20 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
            <div className="mt-8 flex items-center gap-2 text-xs text-zinc-500">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              All systems operational
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-400">
                  {column.title}
                </h4>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-zinc-500 transition hover:text-zinc-200"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.07] pt-6 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} EventSphere Management. Built for the next decade of gatherings.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" /> hello@eventsphere.io
            </span>
            <Link to="/#why" className="transition hover:text-zinc-300">
              Terms
            </Link>
            <Link to="/#why" className="transition hover:text-zinc-300">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
