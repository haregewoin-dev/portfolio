import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Cpu, ExternalLink, Github, Layers, ShieldCheck } from 'lucide-react';
import { getPublicProjectBySlug } from '@/lib/api/public';

export const revalidate = 60;

export default async function ProjectDeepDive({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);

  if (!project) notFound();

  const gallery = project.project_images ?? [];

  return (
    <main className="min-h-screen bg-[var(--bg-ivory)] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--accent-bronze)] transition-colors"
        >
          <ArrowLeft size={14} /> Back to Project Archive
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left: Case Study Content */}
          <div className="lg:col-span-8 space-y-10">
            <header className="space-y-4 border-b border-[var(--border-subtle)] pb-8">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-bronze)] font-medium">
                {project.category || 'Engineering Case Study'}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-medium tracking-tight text-[var(--text-primary)]">
                {project.title}
              </h1>
              <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed">
                {project.description}
              </p>
            </header>

            {project.image_url && (
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#EAE6DD]">
                  <Image
                    src={project.image_url}
                    alt={project.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                  />
                </div>
              </div>
            )}

            {project.content && (
              <div className="space-y-3">
                <h2 className="font-serif text-2xl font-medium text-[var(--text-primary)]">
                  Architecture &amp; Implementation
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
                  {project.content}
                </p>
              </div>
            )}

            {gallery.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-serif text-2xl font-medium text-[var(--text-primary)]">
                  System Diagrams &amp; Screenshots
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {gallery.map((img, idx) => (
                    <div
                      key={img.id || idx}
                      className="border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 space-y-2"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE6DD]">
                        <Image
                          src={img.image_url}
                          alt={img.caption || `${project.title} screenshot ${idx + 1}`}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                      {img.caption && (
                        <p className="text-xs text-[var(--text-secondary)] px-1">
                          {img.caption}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Technical Specifications */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              <div className="grid grid-cols-2 gap-3">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-card)] py-3 text-xs uppercase tracking-widest font-medium text-[var(--text-primary)] hover:border-[var(--accent-bronze)] transition-colors"
                  >
                    <Github size={15} /> Source
                  </a>
                )}
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 bg-[var(--text-primary)] text-[var(--bg-ivory)] py-3 text-xs uppercase tracking-widest font-medium hover:bg-[var(--accent-bronze)] transition-colors"
                  >
                    <ExternalLink size={15} /> Live Demo
                  </a>
                )}
              </div>

              <div className="border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-6">
                <div className="space-y-3">
                  <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--accent-bronze)] font-medium">
                    <Cpu size={14} /> Technology Stack
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {(project.tech_stack ?? []).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-5 border-t border-[var(--border-subtle)] space-y-2">
                  <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--accent-bronze)] font-medium">
                    <ShieldCheck size={14} /> Security &amp; Reliability
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {project.security_notes ||
                      'Built with role-based access control, strict input validation, and row-level security policies.'}
                  </p>
                </div>

                <div className="pt-5 border-t border-[var(--border-subtle)] space-y-2">
                  <h3 className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--accent-bronze)] font-medium">
                    <Layers size={14} /> Status
                  </h3>
                  <p className="text-sm text-[var(--text-primary)] capitalize">
                    {project.status?.replace('_', ' ') ||
                      (project.is_published ? 'Published' : 'In Development')}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
