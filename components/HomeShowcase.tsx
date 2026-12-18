import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  Headphones,
  Languages,
  Mail,
  SlidersHorizontal,
} from 'lucide-react';
import { AboutFaq } from '@/components/AboutFaq';
import { AboutOrpDemo } from '@/components/AboutOrpDemo';
import { DEVELOPER_PROFILE, RSVP_FAQ_ITEMS } from '@/lib/seo';

const CORE_CAPABILITIES = [
  {
    icon: Eye,
    title: 'Fixed-Axis ORP Fixation',
    meta: 'Zero saccadic fatigue · 100–1200 WPM',
    description:
      'Every word aligns its Optimal Recognition Point character on the exact same vertical focal axis, letting you read smoothly without scanning across lines.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Smart Linguistic Pacing',
    meta: 'Punctuation aware · Drift-free loop',
    description:
      'Built on a self-correcting performance.now() loop that gently lingers on commas, sentence endings, numbers, long words, and paragraph transitions.',
  },
  {
    icon: Languages,
    title: 'Bangla Grapheme Engine',
    meta: 'Intl.Segmenter · Conjunct safe',
    description:
      'Native Bengali segmentation preserves যুক্তাক্ষর, ZWJ/ZWNJ sequences, and vowel signs intact so Bangla speed reading stays sharp and distortion-free.',
  },
  {
    icon: Headphones,
    title: 'Offline Focus Sound Studio',
    meta: 'Web Audio API · Private & local',
    description:
      'Synthesize brown noise, rain, warm hum, and binaural waves directly in the browser with no external streaming and full offline PWA installation.',
  },
];

export function HomeShowcase() {
  return (
    <div className="min-h-dvh flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-glass)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight whitespace-nowrap shrink-0"
            style={{ color: 'var(--text-primary)' }}
          >
            Fl<span style={{ color: 'var(--accent)' }}>a</span>sh
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Link
              href="/reader"
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Reader
            </Link>
            <a
              href="#how-rsvp-works"
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              RSVP Science
            </a>
            <a
              href="#developer"
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Developer
            </a>
            <a
              href="#faq"
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/reader"
              className="min-h-[38px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-contrast)',
              }}
            >
              <span>Open Reader</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16 space-y-16 sm:space-y-24">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p
                className="text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                Flash RSVP Speed Reader · Offline PWA · Built by Al A Min
              </p>

              <h1
                className="text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12]"
                style={{ textWrap: 'balance', color: 'var(--text-primary)' }}
              >
                Calm speed reading at a single fixed focal point.
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed max-w-2xl"
                style={{ color: 'var(--text-secondary)' }}
              >
                Flash is a distraction-free{' '}
                <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                  RSVP Speed Reader
                </strong>{' '}
                engineered for English and Bangla readers. By aligning every word around its{' '}
                <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                  Optimal Recognition Point (ORP)
                </strong>
                , your eyes rest still while articles, PDFs, and EPUB books flow smoothly at your natural pace.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/reader"
                className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-2 transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <span>Start Speed Reading</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>

              <a
                href={DEVELOPER_PROFILE.website}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 transition-colors hover:bg-[var(--bg-hover)] whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <span>alaminnna.ami.bd</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <AboutOrpDemo />
          </div>
        </section>

        {/* Metrics Strip (Full-Width Row Below Hero Split) */}
        <section
          aria-label="RSVP Speed Reader highlights"
          className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <div className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              100–1,200
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Adjustable WPM speed range
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              0px
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Horizontal eye saccade drift
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              5 Formats
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              TXT, MD, HTML, PDF &amp; EPUB
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
              100% Local
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Private offline-capable PWA
            </div>
          </div>
        </section>

        {/* How RSVP Speed Reading Works */}
        <section id="how-rsvp-works" className="space-y-8 scroll-mt-24">
          <div className="max-w-2xl space-y-2">
            <h2
              className="text-2xl sm:text-3xl font-semibold tracking-tight"
              style={{ textWrap: 'balance', color: 'var(--text-primary)' }}
            >
              Engineered for deep comprehension without eye strain
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Traditional reading wastes cognitive time hopping between margins. Flash combines research-backed
              RSVP cadence with calm visual restraint.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CORE_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <article
                  key={cap.title}
                  className="rounded-[24px] p-6 space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    boxShadow: 'var(--card-shadow)',
                  }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {cap.title}
                    </h3>
                    <Icon className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} strokeWidth={1.5} />
                  </div>
                  <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {cap.meta}
                  </p>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {cap.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Developer Section: Al A Min (Alaminnna) */}
        <section
          id="developer"
          aria-labelledby="developer-heading"
          className="pt-10 border-t space-y-10 scroll-mt-24"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Identity Column */}
            <div className="lg:col-span-5 space-y-6">
              <div
                className="rounded-[24px] p-6 space-y-5"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  boxShadow: 'var(--card-shadow)',
                }}
              >
                <div className="flex items-center gap-4">
                  <div
                    aria-hidden="true"
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-semibold tracking-tight shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    A<span style={{ color: 'var(--accent)' }}>L</span>
                  </div>
                  <div className="min-w-0">
                    <h2
                      id="developer-heading"
                      className="text-xl sm:text-2xl font-semibold tracking-tight"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {DEVELOPER_PROFILE.name}
                    </h2>
                    <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      Brand: {DEVELOPER_PROFILE.brand}
                    </p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {DEVELOPER_PROFILE.role}
                </p>

                <dl className="space-y-3 pt-3 border-t text-sm" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      Based in
                    </dt>
                    <dd style={{ color: 'var(--text-primary)' }}>{DEVELOPER_PROFILE.location}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      Status
                    </dt>
                    <dd style={{ color: 'var(--text-primary)' }}>{DEVELOPER_PROFILE.status}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      Website
                    </dt>
                    <dd>
                      <a
                        href={DEVELOPER_PROFILE.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium hover:underline underline-offset-4"
                        style={{ color: 'var(--accent)' }}
                      >
                        <span>alaminnna.ami.bd</span>
                        <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </a>
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      Email
                    </dt>
                    <dd>
                      <a
                        href={`mailto:${DEVELOPER_PROFILE.email}`}
                        className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <Mail className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} strokeWidth={1.5} />
                        <span>{DEVELOPER_PROFILE.email}</span>
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Bio & Engineering Philosophy Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                  Meet the Developer
                </p>
                <h3
                  className="text-2xl sm:text-3xl font-semibold tracking-tight"
                  style={{ textWrap: 'balance', color: 'var(--text-primary)' }}
                >
                  {DEVELOPER_PROFILE.tagline}
                </h3>
              </div>

              <div className="space-y-4 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {DEVELOPER_PROFILE.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>

              {/* Unboxed 4-Column Stack Index */}
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                {DEVELOPER_PROFILE.stack.map((column) => (
                  <div key={column.group} className="space-y-2">
                    <h4 className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {column.group}
                    </h4>
                    <ul className="space-y-1 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                      {column.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Verified Platform & Social Directory */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base sm:text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Connect with Al A Min across the web
              </h3>
              <a
                href={DEVELOPER_PROFILE.worksUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium inline-flex items-center gap-1 hover:underline underline-offset-4"
                style={{ color: 'var(--accent)' }}
              >
                <span>View all projects at alaminnna.ami.bd/works</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {DEVELOPER_PROFILE.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 px-4 py-3 rounded-2xl transition-colors hover:bg-[var(--bg-hover)]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    boxShadow: 'var(--card-shadow)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {link.label}
                    </div>
                    <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      {link.handle}
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: 'var(--text-muted)' }}
                    strokeWidth={1.5}
                  />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive FAQ Section */}
        <section id="faq" className="scroll-mt-24">
          <AboutFaq items={RSVP_FAQ_ITEMS} />
        </section>
      </main>

      {/* Minimal Footer */}
      <footer
        className="border-t py-8 px-4 sm:px-8"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        <div
          className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          <div>
            Flash RSVP Speed Reader · Engineered by{' '}
            <a
              href={DEVELOPER_PROFILE.website}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:underline underline-offset-4"
              style={{ color: 'var(--text-primary)' }}
            >
              Al A Min (Alaminnna)
            </a>{' '}
            · {DEVELOPER_PROFILE.location}
          </div>
          <div className="flex items-center gap-5">
            <Link href="/reader" className="hover:underline underline-offset-4 whitespace-nowrap">
              Speed Reader
            </Link>
            <a
              href="https://github.com/alaminnna"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline underline-offset-4 whitespace-nowrap"
            >
              GitHub
            </a>
            <a
              href={`mailto:${DEVELOPER_PROFILE.email}`}
              className="hover:underline underline-offset-4 whitespace-nowrap"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
