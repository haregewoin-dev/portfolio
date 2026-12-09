import type { Skill } from '@/types/admin';

const SKILL_GROUPS: Array<{ category: string; items: string[] }> = [
  {
    category: 'Languages',
    items: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'Java'],
  },
  {
    category: 'Frontend',
    items: ['React', 'Next.js', 'HTML', 'CSS', 'Tailwind CSS'],
  },
  {
    category: 'Backend & APIs',
    items: [
      'Node.js',
      'Django',
      'REST APIs',
      'API Integration',
      'Authentication',
      'Authorization',
      'RBAC',
    ],
  },
  {
    category: 'Databases & Cloud',
    items: [
      'PostgreSQL',
      'MongoDB',
      'Supabase',
      'Database Design & Optimization',
      'AWS',
      'CI/CD',
      'Git',
      'GitHub',
      'Vercel',
    ],
  },
  {
    category: 'Security & Tools',
    items: [
      'Networking',
      'Penetration Testing',
      'Linux',
      'VS Code',
      'Postman',
      'Notion',
    ],
  },
];

export default function TechnicalExpertise({ skills }: { skills: Skill[] }) {
  const groups =
    skills.length > 0
      ? Object.entries(
          skills.reduce<Record<string, string[]>>((acc, skill) => {
            const label = skill.category;
            if (!acc[label]) acc[label] = [];
            acc[label].push(skill.name);
            return acc;
          }, {}),
        ).map(([category, items]) => ({ category, items }))
      : SKILL_GROUPS;

  return (
    <section
      id="skills"
      className="py-16 lg:py-24 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-10">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-bronze)] font-medium">
            Skills &amp; Tools
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)]">
            Technical Stack
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[var(--border-subtle)] border border-[var(--border-subtle)]">
          {groups.map((group) => (
            <div key={group.category} className="bg-[var(--bg-card)] p-7 space-y-4">
              <h3 className="text-xs uppercase tracking-[0.18em] text-[var(--accent-bronze)] font-medium">
                {group.category}
              </h3>
              <ul className="space-y-2">
                {group.items.map((tech) => (
                  <li
                    key={tech}
                    className="text-base text-[var(--text-primary)] flex items-center gap-2.5 leading-relaxed"
                  >
                    <span className="h-1 w-1 rounded-full bg-[var(--accent-bronze)] shrink-0" />
                    <span>{tech}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
