import Image from 'next/image';
import Link from 'next/link';
import type { Profile } from '@/types/admin';

const HERO_COPY = {
  portraitFallback: '/assets/portrait.jpg',
  name: 'Haregewoin Worku',
  subtitle: 'Software Engineer · Addis Ababa',
  statusBadge: 'OPEN TO WORK',
  eyebrow: 'ADDIS ABABA · SOFTWARE ENGINEERING, QA & SECURITY',
  headline: 'Full-Stack Software Engineer | Next.js, TypeScript & Backend Systems',
  bio: 'Software Engineer (B.Sc., AASTU) working across full-stack TypeScript applications, backend workflows, and quality assurance—with a growing focus on networking and security.',
  primaryCta: {
    label: 'Say Hello →',
    href: '#contact',
  },
  secondaryCta: {
    label: 'About Me →',
    href: '#about',
  },
} as const;

export default function Hero({ profile }: { profile: Profile | null }) {
  const fullName = profile?.full_name || HERO_COPY.name;
  const isAvailable = profile?.is_available ?? true;
  const portraitSrc = profile?.avatar_url || HERO_COPY.portraitFallback;

  return (
    <section
      id="home"
      className="pt-28 pb-16 lg:pt-36 lg:pb-24 border-b border-[var(--border-subtle)] bg-[var(--bg-ivory)]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Compact Circular Portrait + Caption */}
          <div className="lg:col-span-4 space-y-4">
            <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 overflow-hidden">
              <div className="relative w-full h-full rounded-full overflow-hidden bg-[#ECE8DF]">
                <Image
                  src={portraitSrc}
                  alt={`${fullName} — ${HERO_COPY.subtitle}`}
                  fill
                  priority
                  fetchPriority="high"
                  quality={80}
                  sizes="(max-width: 640px) 144px, 176px"
                  className="object-cover object-top"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
              <div>
                <p className="font-serif text-lg font-semibold text-[var(--text-primary)]">
                  {fullName}
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  {HERO_COPY.subtitle}
                </p>
              </div>
              {isAvailable && (
                <span className="text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--accent-bronze)] font-medium shrink-0">
                  {HERO_COPY.statusBadge}
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Eyebrow, Headline, Concise Intro & CTAs */}
          <div className="lg:col-span-8 space-y-7">
            <div className="space-y-5">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--accent-bronze)] font-medium">
                {HERO_COPY.eyebrow}
              </p>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-medium leading-[1.08] tracking-tight text-[var(--text-primary)]">
                {HERO_COPY.headline}
              </h1>

              <p className="text-base sm:text-[17px] text-[var(--text-secondary)] leading-relaxed max-w-xl">
                {HERO_COPY.bio}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={HERO_COPY.primaryCta.href}
                className="inline-flex items-center justify-center px-6 py-3 bg-[var(--text-primary)] text-[var(--bg-ivory)] text-sm font-medium hover:bg-[var(--accent-bronze)] transition-colors"
              >
                {HERO_COPY.primaryCta.label}
              </Link>
              <Link
                href={HERO_COPY.secondaryCta.href}
                className="inline-flex items-center justify-center px-6 py-3 border border-[var(--border-subtle)] text-[var(--text-primary)] text-sm font-medium hover:border-[var(--accent-bronze)] hover:text-[var(--accent-bronze)] transition-colors"
              >
                {HERO_COPY.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
