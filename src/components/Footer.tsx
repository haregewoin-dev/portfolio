import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import type { Profile, SocialLink } from '@/types/admin';

export default function Footer({
  profile,
  socialLinks,
}: {
  profile: Profile | null;
  socialLinks: SocialLink[];
}) {
  const fullName = profile?.full_name || 'Haregewoin Worku Gezahegn';

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-center sm:text-left">
          <p className="font-serif text-lg font-medium text-[var(--text-primary)]">
            {fullName}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            &copy; {new Date().getFullYear()} {fullName}. All rights reserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[var(--text-secondary)]">
          <Link href="/#home" className="hover:text-[var(--text-primary)] transition-colors">
            Home
          </Link>
          <Link href="/projects" className="hover:text-[var(--text-primary)] transition-colors">
            Projects
          </Link>
          <Link href="/#about" className="hover:text-[var(--text-primary)] transition-colors">
            About
          </Link>
          <Link href="/#experience" className="hover:text-[var(--text-primary)] transition-colors">
            Experience
          </Link>
          <Link href="/#contact" className="hover:text-[var(--text-primary)] transition-colors">
            Contact
          </Link>
          {socialLinks.slice(0, 3).map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--accent-bronze)] transition-colors"
            >
              {link.platform}
            </a>
          ))}
        </div>

        <a
          href="#home"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--accent-bronze)] transition-colors"
        >
          Top <ArrowUp size={13} />
        </a>
      </div>
    </footer>
  );
}
