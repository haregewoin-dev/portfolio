import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getPublicProjects } from '@/lib/api/public';
import ProjectCard from '@/components/ProjectCard';

export const revalidate = 60;

export default async function ProjectsArchivePage() {
  const projects = await getPublicProjects(50);

  return (
    <main className="min-h-screen bg-[var(--bg-ivory)] pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-12">
        <div className="space-y-4 border-b border-[var(--border-subtle)] pb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--accent-bronze)] transition-colors"
          >
            <ArrowLeft size={14} /> Back to Home
          </Link>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[var(--text-primary)]">
            Project Archive
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            A complete catalog of full-stack applications, security-focused systems, and engineering case studies.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
            <p className="font-serif text-xl text-[var(--text-primary)]">
              No published projects found
            </p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Publish projects in the Admin Dashboard to display them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
