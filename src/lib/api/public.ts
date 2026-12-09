import { createClient } from '@/lib/supabase/server';
import type {
  Education,
  Experience,
  Profile,
  ProjectItem,
  SiteSettings,
  Skill,
  SocialLink,
} from '@/types/admin';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

async function fetchFromApi<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json && typeof json === 'object' && 'data' in json && 'success' in json) {
      return json.data as T;
    }
    return json as T;
  } catch {
    return null;
  }
}

export async function getPublicProfile(): Promise<Profile | null> {
  const fromApi = await fetchFromApi<Profile | null>('/profile');
  if (fromApi) return fromApi;

  try {
    const supabase = await createClient();
    const { data } = await supabase.from('profiles').select('*').limit(1).maybeSingle();
    return (data as Profile) ?? null;
  } catch {
    return null;
  }
}

export async function getPublicProjects(limit = 20): Promise<ProjectItem[]> {
  const fromApi = await fetchFromApi<{ items: ProjectItem[] }>(
    `/projects?published=true&limit=${limit}&sortBy=display_order&sortOrder=asc`,
  );
  if (fromApi?.items) return fromApi.items;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('projects')
      .select('*, project_images(*)')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(limit);
    return (data as ProjectItem[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicProjectBySlug(slug: string): Promise<ProjectItem | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('projects')
      .select('*, project_images(*)')
      .eq('slug', slug)
      .maybeSingle();
    return (data as ProjectItem) ?? null;
  } catch {
    return null;
  }
}

export async function getPublicSkills(): Promise<Skill[]> {
  const fromApi = await fetchFromApi<Skill[]>('/skills');
  if (fromApi) return fromApi;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true });
    return (data as Skill[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicExperience(): Promise<Experience[]> {
  const fromApi = await fetchFromApi<Experience[]>('/experience');
  if (fromApi) return fromApi;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('experiences')
      .select('*')
      .order('is_current', { ascending: false })
      .order('start_date', { ascending: false });
    return (data as Experience[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicEducation(): Promise<Education[]> {
  const fromApi = await fetchFromApi<Education[]>('/education');
  if (fromApi) return fromApi;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('education')
      .select('*')
      .order('start_year', { ascending: false });
    return (data as Education[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicSocialLinks(): Promise<SocialLink[]> {
  const fromApi = await fetchFromApi<SocialLink[]>('/social-links');
  if (fromApi) return fromApi.filter((s) => s.is_active);

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('social_links')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });
    return (data as SocialLink[]) ?? [];
  } catch {
    return [];
  }
}

export async function getPublicSettings(): Promise<SiteSettings | null> {
  const fromApi = await fetchFromApi<SiteSettings>('/settings');
  if (fromApi) return fromApi;

  try {
    const supabase = await createClient();
    const { data } = await supabase.from('site_settings').select('*').limit(1).maybeSingle();
    return (data as SiteSettings) ?? null;
  } catch {
    return null;
  }
}
