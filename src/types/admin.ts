export interface Profile {
  id: string;
  user_id?: string;
  full_name: string;
  professional_title: string;
  bio: string;
  introduction: string;
  avatar_url?: string | null;
  cv_url?: string | null;
  email: string;
  phone?: string;
  location?: string;
  role: 'admin' | 'editor' | 'viewer';
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  username?: string;
  url: string;
  icon?: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ProjectImage {
  id?: string;
  project_id?: string;
  image_url: string;
  caption?: string;
  display_order?: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  content?: string;
  tech_stack: string[];
  category: string;
  status: 'in_progress' | 'completed' | 'archived' | 'maintenance';
  github_url?: string | null;
  live_url?: string | null;
  image_url?: string | null;
  security_notes?: string | null;
  completion_date?: string | null;
  is_published: boolean;
  is_featured: boolean;
  display_order: number;
  project_images?: ProjectImage[];
  created_at: string;
  updated_at: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages?: number;
}

export type SkillCategory =
  | 'Frontend'
  | 'Backend'
  | 'Database'
  | 'DevOps'
  | 'Security'
  | 'Tools and Technologies';

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  icon?: string;
  display_order: number;
  created_at: string;
}

export interface Experience {
  id: string;
  job_title: string;
  company_name: string;
  company_logo?: string | null;
  employment_type: 'Full-time' | 'Part-time' | 'Contract' | 'Freelance' | 'Internship';
  location?: string;
  start_date: string;
  end_date?: string | null;
  is_current: boolean;
  description: string;
  technologies: string[];
  display_order: number;
  created_at: string;
}

export interface Education {
  id: string;
  institution_name: string;
  degree: string;
  field_of_study: string;
  start_year: number;
  graduation_year?: number | null;
  description?: string;
  certificate_url?: string | null;
  display_order: number;
  created_at: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon?: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  client_position: string;
  company: string;
  client_image?: string | null;
  content: string;
  rating: number;
  is_visible: boolean;
  created_at: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  cover_image?: string | null;
  category_id?: string | null;
  blog_categories?: BlogCategory | null;
  tags: string[];
  seo_title?: string;
  seo_description?: string;
  status: 'draft' | 'published';
  published_at?: string | null;
  reading_time_minutes?: number;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  sender_name: string;
  email: string;
  subject: string;
  message: string;
  attachment_url?: string | null;
  status: 'unread' | 'read' | 'archived';
  is_starred: boolean;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  site_title: string;
  site_description: string;
  seo_keywords: string[];
  og_image_url?: string | null;
  favicon_url?: string | null;
  logo_url?: string | null;
  default_theme: 'light' | 'dark' | 'system';
  primary_color: string;
  maintenance_mode: boolean;
  analytics_enabled: boolean;
}

export interface MediaFile {
  id: string;
  file_name: string;
  original_name: string;
  bucket: string;
  folder: string;
  storage_path: string;
  public_url: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  summary: string;
  created_at: string;
}

export interface AnalyticsOverview {
  stats: {
    totalProjects: number;
    publishedProjects: number;
    totalSkills: number;
    workExperience: number;
    blogArticles: number;
    unreadMessages: number;
    portfolioViews: number;
  };
  portfolioStatus: {
    isLive: boolean;
    analyticsEnabled: boolean;
  };
  viewsChart: Array<{ date: string; views: number }>;
  recentProjects: ProjectItem[];
  recentMessages: ContactMessage[];
  recentActivities: ActivityLog[];
}
