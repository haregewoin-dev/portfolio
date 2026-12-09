import type { ProjectItem } from '@/types/admin';

export default function ProjectsSection({ projects }: { projects: ProjectItem[] }) {
  // Hidden on the home page for now; projects can be added and enabled from the dashboard later.
  void projects;
  return null;
}
