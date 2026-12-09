import type { Profile } from '@/types/admin';

const ABOUT_COPY = {
  heading: 'About Me',
  intro:
    'I turn rough ideas into practical, working software—reading the real environment first, spotting risks early, and building what holds up in practice.',
  strengths: [
    {
      title: 'Environment & Feasibility',
      description:
        'Reading specific operational constraints and shaping rough ideas into realistic, implementable software designs.',
    },
    {
      title: 'Risk & Root-Cause Analysis',
      description:
        'Identifying failure points early, tracing what breaks rather than guessing, and resolving complex workflow or database issues.',
    },
    {
      title: 'Troubleshooting & System Reliability',
      description:
        'Debugging production issues, validating APIs and edge cases, and keeping backend and full-stack workflows dependable.',
    },
    {
      title: 'Securing Systems',
      description:
        'Applying access control (RBAC), defensive engineering, and hands-on networking and penetration testing awareness to protect systems and data.',
    },
  ],
} as const;

export default function AboutSection({ profile }: { profile: Profile | null }) {
  void profile;

  return (
    <section
      id="about"
      className="py-16 lg:py-24 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)]">
              {ABOUT_COPY.heading}
            </h2>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <p className="max-w-[65ch] text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
              {ABOUT_COPY.intro}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[var(--border-subtle)]">
              {ABOUT_COPY.strengths.map((item) => (
                <div key={item.title} className="space-y-1.5">
                  <h3 className="font-serif text-lg font-medium text-[var(--text-primary)]">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
