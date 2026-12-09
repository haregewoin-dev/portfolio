import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import type { ProjectItem } from '@/types/admin';

export default function ProjectCard({ project }: { project: ProjectItem }) {
  const gallery = project.project_images ?? [];
  const primaryImage = project.image_url || gallery[0]?.image_url;
  const secondaryImage =
    gallery.find((g) => g.image_url !== primaryImage)?.image_url ?? null;

  return (
    <article className="group border border-[var(--border-subtle)] bg-[var(--bg-card)] flex flex-col justify-between transition-colors hover:border-[var(--accent-bronze)]">
      <div>
        {/* Visual Preview: Side-by-side when architecture/gallery + screenshot exist, otherwise clean single frame */}
        {primaryImage ? (
          secondaryImage ? (
            <div className="grid grid-cols-2 gap-px bg-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
              <div className="relative aspect-[16/11] bg-[#EAE6DD] overflow-hidden">
                <Image
                  src={primaryImage}
                  alt={`${project.title} — Architecture & System Overview`}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 text-[10px] uppercase tracking-wider bg-[var(--bg-ivory)]/90 text-[var(--text-primary)] border border-[var(--border-subtle)]">
                  System
                </span>
              </div>
              <div className="relative aspect-[16/11] bg-[#EAE6DD] overflow-hidden">
                <Image
                  src={secondaryImage}
                  alt={`${project.title} — Application Interface`}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 text-[10px] uppercase tracking-wider bg-[var(--bg-ivory)]/90 text-[var(--text-primary)] border border-[var(--border-subtle)]">
                  Interface
                </span>
              </div>
            </div>
          ) : (
            <div className="relative aspect-[16/9] w-full bg-[#EAE6DD] border-b border-[var(--border-subtle)] overflow-hidden">
              <Image
                src={primaryImage}
                alt={project.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </div>
          )
        ) : (
          <div className="aspect-[16/9] w-full bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex items-center justify-center px-6">
            <span className="font-serif text-xl text-[var(--text-secondary)]">
              {project.category || 'Engineering Case Study'}
            </span>
          </div>
        )}

        {/* Body */}
        <div className="p-6 lg:p-7 space-y-4">
          <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.18em]">
            <span className="text-[var(--accent-bronze)] font-medium">
              {project.category || 'Full-Stack'}
            </span>
            {project.completion_date && (
              <span className="text-[var(--text-secondary)]">
                {project.completion_date.slice(0, 4)}
              </span>
            )}
          </div>

          <h3 className="font-serif text-2xl font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-bronze)] transition-colors">
            <Link href={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed line-clamp-3">
            {project.description}
          </p>

          {(project.tech_stack ?? []).length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {project.tech_stack.slice(0, 6).map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-0.5 text-[11px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 lg:px-7 py-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4 bg-[var(--bg-surface)]/50">
        <Link
          href={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-[var(--text-primary)] hover:text-[var(--accent-bronze)] transition-colors"
        >
          Case Study <ArrowUpRight size={14} />
        </Link>

        <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)]">
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
              aria-label={`${project.title} GitHub repository`}
            >
              <Github size={14} />
              <span>Code</span>
            </a>
          )}
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
              aria-label={`${project.title} live demo`}
            >
              <ExternalLink size={14} />
              <span>Live</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
