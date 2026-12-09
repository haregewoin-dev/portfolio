'use client';

import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Download, Github, Linkedin, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import type { Profile, SocialLink } from '@/types/admin';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

const FALLBACK_CV_URL = '/HAREGEWOIN_WORKU(cv).pdf';

export default function Contact({
  profile,
  socialLinks,
}: {
  profile: Profile | null;
  socialLinks: SocialLink[];
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const email = profile?.email || 'Haregewoin624@gmail.com';
  const phone = profile?.phone || '+251946081497';
  const location = profile?.location || 'Addis Ababa, Ethiopia';
  const cvUrl = profile?.cv_url || FALLBACK_CV_URL;

  const githubLink =
    socialLinks.find((s) => s.platform.toLowerCase().includes('github'))?.url ||
    'https://github.com/haregewoin-dev/';
  const linkedinLink =
    socialLinks.find((s) => s.platform.toLowerCase().includes('linkedin'))?.url ||
    'https://www.linkedin.com/in/haregewoin-worku-1b0139245';

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      sender_name: String(formData.get('name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      subject: String(formData.get('subject') || 'Portfolio Inquiry').trim(),
      message: String(formData.get('message') || '').trim(),
    };

    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || 'Unable to send message right now.');
      }

      setIsSuccess(true);
      e.currentTarget.reset();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Failed to submit message. Please email directly.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="contact" className="py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-bronze)] font-medium">
                Get in Touch
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)]">
                Let&apos;s Collaborate
              </h2>
              <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                Open to software engineering roles, backend work, and security-focused projects.
              </p>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              <a
                href={`mailto:${email}`}
                className="py-4 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <Mail size={16} className="text-[var(--accent-bronze)]" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Email
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{email}</p>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-[var(--text-secondary)] group-hover:text-[var(--accent-bronze)] transition-colors"
                />
              </a>

              <a
                href={`tel:${phone}`}
                className="py-4 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <Phone size={16} className="text-[var(--accent-bronze)]" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Phone
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{phone}</p>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-[var(--text-secondary)] group-hover:text-[var(--accent-bronze)] transition-colors"
                />
              </a>

              <div className="py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MapPin size={16} className="text-[var(--accent-bronze)]" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      Location
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{location}</p>
                  </div>
                </div>
              </div>

              <a
                href={linkedinLink}
                target="_blank"
                rel="noreferrer"
                className="py-4 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <Linkedin size={16} className="text-[var(--accent-bronze)]" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      LinkedIn
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Haregewoin Worku Gezahegn
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-[var(--text-secondary)] group-hover:text-[var(--accent-bronze)] transition-colors"
                />
              </a>

              <a
                href={githubLink}
                target="_blank"
                rel="noreferrer"
                className="py-4 flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <Github size={16} className="text-[var(--accent-bronze)]" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                      GitHub
                    </p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      github.com/haregewoin-dev
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  size={16}
                  className="text-[var(--text-secondary)] group-hover:text-[var(--accent-bronze)] transition-colors"
                />
              </a>
            </div>

            <div>
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download="HAREGEWOIN_WORKU(cv).pdf"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[var(--border-subtle)] text-xs uppercase tracking-widest font-medium text-[var(--text-primary)] hover:border-[var(--accent-bronze)] hover:text-[var(--accent-bronze)] transition-colors"
              >
                <Download size={14} /> Download Curriculum Vitae
              </a>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 lg:p-10">
              {isSuccess ? (
                <div className="py-12 text-center space-y-4">
                  <CheckCircle2
                    size={44}
                    className="mx-auto text-[var(--accent-bronze)]"
                  />
                  <h3 className="font-serif text-2xl font-medium text-[var(--text-primary)]">
                    Message Received
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                    Thank you for reaching out. Your inquiry has been recorded and I will respond promptly.
                  </p>
                  <button
                    onClick={() => setIsSuccess(false)}
                    className="mt-2 px-5 py-2 border border-[var(--border-subtle)] text-xs uppercase tracking-widest text-[var(--text-primary)] hover:border-[var(--accent-bronze)]"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {errorMsg && (
                    <div className="p-3 border border-red-300 bg-red-50 text-xs text-red-700">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="block text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                        Full Name
                      </label>
                      <input
                        required
                        name="name"
                        placeholder="Jane Doe"
                        className="w-full h-11 px-3.5 border border-[var(--border-subtle)] bg-[var(--bg-ivory)]/50 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:border-[var(--accent-bronze)]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                        Email Address
                      </label>
                      <input
                        required
                        type="email"
                        name="email"
                        placeholder="jane@company.com"
                        className="w-full h-11 px-3.5 border border-[var(--border-subtle)] bg-[var(--bg-ivory)]/50 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:border-[var(--accent-bronze)]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                      Subject
                    </label>
                    <input
                      required
                      name="subject"
                      placeholder="Engineering Collaboration / Role Inquiry"
                      className="w-full h-11 px-3.5 border border-[var(--border-subtle)] bg-[var(--bg-ivory)]/50 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:border-[var(--accent-bronze)]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                      Message
                    </label>
                    <textarea
                      required
                      name="message"
                      rows={5}
                      placeholder="Share details about your project, team, or timeline..."
                      className="w-full p-3.5 border border-[var(--border-subtle)] bg-[var(--bg-ivory)]/50 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:border-[var(--accent-bronze)] resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[var(--text-primary)] text-[var(--bg-ivory)] text-xs uppercase tracking-widest font-medium hover:bg-[var(--accent-bronze)] transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <>
                        Send Message <Send size={14} />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
