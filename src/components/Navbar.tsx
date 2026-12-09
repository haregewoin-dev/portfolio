'use client';

import { cn } from '@/lib/utils';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const navItems = [
  { name: 'Home', path: '/#home', section: 'home' },
  { name: 'Projects', path: '/#projects', section: 'projects' },
  { name: 'About', path: '/#about', section: 'about' },
  { name: 'Experience', path: '/#experience', section: 'experience' },
  { name: 'Contact', path: '/#contact', section: 'contact' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (pathname !== '/') return;
    const handleScroll = () => {
      const sections = ['home', 'projects', 'experience', 'about', 'contact'];
      const current = sections.find((id) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.top >= -140 && rect.top <= 320;
      });
      if (current) setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <header className="w-full border-b border-[var(--border-subtle)] bg-[var(--bg-ivory)]/95 backdrop-blur-md fixed top-0 left-0 z-50">
      <nav
        aria-label="Primary"
        className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between"
      >
        <Link
          href="/"
          className="font-serif text-xl font-semibold tracking-tight text-[var(--text-primary)] hover:text-[var(--accent-bronze)] transition-colors"
        >
          Haregewoin Worku
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex items-center gap-7">
            {navItems.map((item) => {
              const isActive =
                pathname === '/'
                  ? activeSection === item.section
                  : item.section === 'projects' && pathname?.startsWith('/projects');

              return (
                <li key={item.name}>
                  <Link
                    href={item.path}
                    className={cn(
                      'text-sm tracking-wide transition-colors pb-1 border-b',
                      isActive
                        ? 'text-[var(--text-primary)] border-[var(--accent-bronze)] font-medium'
                        : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]',
                    )}
                  >
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href="/admin"
            className="text-xs uppercase tracking-widest px-3.5 py-1.5 border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-bronze)] hover:text-[var(--text-primary)] transition-colors"
          >
            Admin
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsOpen((o) => !o)}
          className="md:hidden p-2 text-[var(--text-primary)]"
          aria-label="Toggle Navigation"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-ivory)] px-6 py-6 space-y-4">
          <ul className="space-y-3">
            {navItems.map((item) => (
              <li key={item.name}>
                <Link
                  href={item.path}
                  onClick={() => setIsOpen(false)}
                  className="block py-1.5 text-base font-medium text-[var(--text-primary)] hover:text-[var(--accent-bronze)] transition-colors"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
          <div className="pt-3 border-t border-[var(--border-subtle)]">
            <Link
              href="/admin"
              onClick={() => setIsOpen(false)}
              className="inline-block text-xs uppercase tracking-widest px-4 py-2 border border-[var(--border-subtle)] text-[var(--text-secondary)]"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
