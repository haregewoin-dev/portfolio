import AboutSection from '@/components/About';
import Contact from '@/components/Contact';
import ExperienceSection from '@/components/ExperienceSection';
import ExperienceSummary from '@/components/ExperienceSummary';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import ProjectsSection from '@/components/Project';
import TechnicalExpertise from '@/components/TechnicalExpertise';
import {
  getPublicEducation,
  getPublicExperience,
  getPublicProfile,
  getPublicProjects,
  getPublicSkills,
  getPublicSocialLinks,
} from '@/lib/api/public';

export const revalidate = 60;

export default async function HomePage() {
  const [profile, projects, skills, experiences, education, socialLinks] =
    await Promise.all([
      getPublicProfile(),
      getPublicProjects(12),
      getPublicSkills(),
      getPublicExperience(),
      getPublicEducation(),
      getPublicSocialLinks(),
    ]);

  return (
    <div className="min-h-screen bg-[var(--bg-ivory)] text-[var(--text-primary)]">
      <main>
        <Hero profile={profile} />
        <ExperienceSummary experiences={experiences} education={education} />
        <ProjectsSection projects={projects} />
        <TechnicalExpertise skills={skills} />
        <ExperienceSection experiences={experiences} education={education} />
        <AboutSection profile={profile} />
        <Contact profile={profile} socialLinks={socialLinks} />
      </main>
      <Footer profile={profile} socialLinks={socialLinks} />
    </div>
  );
}
