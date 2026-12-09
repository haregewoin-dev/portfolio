import type { Education, Experience } from '@/types/admin';

const SUMMARY_ITEMS = [
  {
    label: 'Current Role',
    value: 'AfroSmart Tech',
    detail: 'Junior Full-Stack Developer · TypeScript & PostgreSQL',
  },
  {
    label: 'Education',
    value: 'B.Sc. Software Eng.',
    detail: 'AASTU · 2020 – 2025',
  },
  {
    label: 'Reliability',
    value: 'QA & Root Cause',
    detail: 'E2E testing, API validation & debugging',
  },
  {
    label: 'Security',
    value: 'INSA Training',
    detail: 'Penetration testing & access control',
  },
] as const;

export default function ExperienceSummary({
  experiences,
  education,
}: {
  experiences: Experience[];
  education: Education[];
}) {
  const latestExp = experiences[0];
  const latestEdu = education[0];

  const items = SUMMARY_ITEMS.map((item, idx) => {
    if (idx === 0 && latestExp) {
      return {
        label: 'Current Role',
        value: latestExp.company_name,
        detail: `${latestExp.job_title} · ${latestExp.employment_type}`,
      };
    }
    if (idx === 1 && latestEdu) {
      return {
        label: 'Education',
        value: `${latestEdu.degree} · ${latestEdu.graduation_year || '2025'}`,
        detail: latestEdu.institution_name,
      };
    }
    return item;
  });

  return (
    <section className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]">
          {items.map((item, idx) => (
            <div
              key={item.label}
              className={`py-4 sm:py-0 ${idx > 0 ? 'sm:pl-8' : ''} ${
                idx < items.length - 1 ? 'sm:pr-8' : ''
              }`}
            >
              <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--accent-bronze)] font-medium">
                {item.label}
              </p>
              <p className="font-serif text-xl font-medium text-[var(--text-primary)] mt-1">
                {item.value}
              </p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-1">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
