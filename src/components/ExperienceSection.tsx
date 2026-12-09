import type { Education, Experience } from '@/types/admin';

const DEFAULT_EXPERIENCES: Array<{
  id: string;
  job_title: string;
  company_name: string;
  location: string;
  period: string;
  description: string;
  technologies: string[];
}> = [
  {
    id: 'afrosmart-tech',
    job_title: 'Junior Full-Stack Developer',
    company_name: 'AfroSmart Tech',
    location: 'Addis Ababa',
    period: '07/2026 – Present',
    description:
      'Building Wonfel with TypeScript, Next.js, Node.js, and PostgreSQL—implementing RBAC, membership history tracking, schema migrations, and rollback integration tests.',
    technologies: ['TypeScript', 'Next.js', 'Node.js', 'PostgreSQL', 'RBAC'],
  },
  {
    id: 'hydrus-ai',
    job_title: 'Quality Assurance',
    company_name: 'Hydrus AI',
    location: 'Remote',
    period: '12/2025 – 04/2026',
    description:
      'Traced production defects, executed regression and E2E suites, validated APIs, and improved application performance by 15% through root-cause analysis.',
    technologies: ['QA Testing', 'E2E', 'API Validation', 'Root-Cause Analysis'],
  },
  {
    id: 'addis-pay',
    job_title: 'Frontend Developer Intern',
    company_name: 'Addis Pay',
    location: 'Addis Ababa',
    period: '06/2024 – 09/2024',
    description:
      'Developed responsive React and TypeScript interfaces, integrated REST APIs, and participated in peer code reviews.',
    technologies: ['React', 'TypeScript', 'REST APIs'],
  },
];

const DEFAULT_EDUCATION = [
  {
    id: 'edu-aastu',
    institution_name: 'Addis Ababa Science and Technology University',
    degree: 'B.Sc. in Software Engineering',
    period: '06/2020 – 06/2025',
    location: 'Addis Ababa, Ethiopia',
    description: 'Software architecture, databases, algorithms, and systems engineering.',
  },
];

const COMMUNITY_AND_CERTS = [
  {
    title: 'HardSkills Lab — Live Cohort Participant (Current)',
    detail:
      'Actively participating in live sessions for Data Analysis with Python and Artificial Intelligence & Machine Learning, sharpening practical data workflows and applied ML skills alongside peers.',
  },
  {
    title: 'INSA cybersecurity training',
    detail: 'Hands-on training in penetration testing, digital forensics, and access control.',
  },
  {
    title: 'Presidential Mentorship Program (IIE)',
    detail: 'Certificate of Achievement for leadership and communication.',
  },
  {
    title: 'Ethiopian Statistical Service',
    detail: 'Volunteer Data Assistant.',
  },
] as const;

export default function ExperienceSection({
  experiences,
  education,
}: {
  experiences: Experience[];
  education: Education[];
}) {
  const displayExperiences =
    experiences.length > 0
      ? experiences.map((exp) => ({
          id: exp.id,
          job_title: exp.job_title,
          company_name: exp.company_name,
          location: exp.location || exp.employment_type,
          period: `${exp.start_date?.slice(0, 7)} – ${
            exp.is_current ? 'Present' : exp.end_date?.slice(0, 7) || 'N/A'
          }`,
          description: exp.description,
          technologies: exp.technologies ?? [],
        }))
      : DEFAULT_EXPERIENCES;

  const displayEducation =
    education.length > 0
      ? education.map((edu) => ({
          id: edu.id,
          institution_name: edu.institution_name,
          degree: `${edu.degree} in ${edu.field_of_study}`,
          period: `${edu.start_year} – ${edu.graduation_year || 'Present'}`,
          location: 'Addis Ababa, Ethiopia',
          description: edu.description || '',
        }))
      : DEFAULT_EDUCATION;

  return (
    <section
      id="experience"
      className="py-16 lg:py-24 border-b border-[var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-bronze)] font-medium">
            Experience &amp; Background
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)]">
            Work, Education &amp; Community
          </h2>
        </div>

        {/* Work Experience Timeline */}
        <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
          {displayExperiences.map((exp) => (
            <div
              key={exp.id}
              className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10"
            >
              <div className="lg:col-span-4 space-y-1">
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent-bronze)] font-medium">
                  {exp.period}
                </p>
                <h3 className="font-serif text-xl font-medium text-[var(--text-primary)]">
                  {exp.job_title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)]">
                  {exp.company_name}
                  {exp.location ? ` · ${exp.location}` : ''}
                </p>
              </div>

              <div className="lg:col-span-8 space-y-3">
                <p className="text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                  {exp.description}
                </p>
                {exp.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {exp.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 text-xs border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Education & Certifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-xs uppercase tracking-[0.22em] text-[var(--text-secondary)] font-medium">
              Education
            </h3>
            <div className="space-y-4">
              {displayEducation.map((edu) => (
                <div
                  key={edu.id}
                  className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--accent-bronze)] uppercase tracking-wider font-medium">
                    <span>{edu.period}</span>
                    <span>{edu.location}</span>
                  </div>
                  <h4 className="font-serif text-lg font-medium text-[var(--text-primary)]">
                    {edu.degree}
                  </h4>
                  <p className="text-sm font-medium text-[var(--text-secondary)]">
                    {edu.institution_name}
                  </p>
                  {edu.description && (
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed pt-1">
                      {edu.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-xs uppercase tracking-[0.22em] text-[var(--text-secondary)] font-medium">
              Certifications &amp; Community
            </h3>
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
              {COMMUNITY_AND_CERTS.map((item) => (
                <div key={item.title} className="p-4 space-y-1">
                  <h4 className="font-serif text-lg font-medium text-[var(--text-primary)]">
                    {item.title}
                  </h4>
                  <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                    {item.detail}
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
