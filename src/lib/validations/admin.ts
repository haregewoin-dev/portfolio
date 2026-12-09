import { z } from 'zod';

export const profileSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  professional_title: z.string().min(2, 'Professional title is required'),
  bio: z.string().min(10, 'Biography must be at least 10 characters'),
  introduction: z.string().optional().default(''),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional().default(''),
  location: z.string().optional().default(''),
  avatar_url: z.string().nullable().optional(),
  cv_url: z.string().nullable().optional(),
  is_available: z.boolean().default(true),
});

export const projectSchema = z.object({
  title: z.string().min(2, 'Project title is required'),
  slug: z.string().optional().default(''),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  content: z.string().optional().default(''),
  category: z.string().min(1, 'Category is required'),
  status: z.enum(['in_progress', 'completed', 'archived', 'maintenance']),
  tech_stack_input: z.string().optional().default(''),
  github_url: z.string().url('Invalid GitHub URL').or(z.literal('')).optional(),
  live_url: z.string().url('Invalid Live URL').or(z.literal('')).optional(),
  image_url: z.string().optional().default(''),
  security_notes: z.string().optional().default(''),
  completion_date: z.string().optional().default(''),
  is_published: z.boolean().default(false),
  is_featured: z.boolean().default(false),
});

export const skillSchema = z.object({
  name: z.string().min(1, 'Skill name is required'),
  category: z.enum([
    'Frontend',
    'Backend',
    'Database',
    'DevOps',
    'Security',
    'Tools and Technologies',
  ]),
  proficiency: z.coerce.number().min(0).max(100),
  icon: z.string().optional().default('code'),
  display_order: z.coerce.number().int().min(0).default(0),
});

export const experienceSchema = z.object({
  job_title: z.string().min(2, 'Job title is required'),
  company_name: z.string().min(2, 'Company name is required'),
  company_logo: z.string().optional().default(''),
  employment_type: z.enum(['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship']),
  location: z.string().optional().default(''),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().optional().default(''),
  is_current: z.boolean().default(false),
  description: z.string().min(10, 'Description is required'),
  technologies_input: z.string().optional().default(''),
});

export const educationSchema = z.object({
  institution_name: z.string().min(2, 'Institution name is required'),
  degree: z.string().min(2, 'Degree is required'),
  field_of_study: z.string().min(2, 'Field of study is required'),
  start_year: z.coerce.number().int().min(1980).max(2050),
  graduation_year: z.coerce.number().int().min(1980).max(2050).nullable().optional(),
  description: z.string().optional().default(''),
  certificate_url: z.string().url('Invalid URL').or(z.literal('')).optional(),
});

export const serviceSchema = z.object({
  title: z.string().min(2, 'Service title is required'),
  description: z.string().min(10, 'Description is required'),
  icon: z.string().optional().default('layers'),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  client_name: z.string().min(2, 'Client name is required'),
  client_position: z.string().optional().default(''),
  company: z.string().optional().default(''),
  client_image: z.string().optional().default(''),
  content: z.string().min(10, 'Testimonial content is required'),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  is_visible: z.boolean().default(true),
});

export const blogPostSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  slug: z.string().optional().default(''),
  excerpt: z.string().optional().default(''),
  content: z.string().min(20, 'Content must be at least 20 characters'),
  cover_image: z.string().optional().default(''),
  category_id: z.string().optional().default(''),
  tags_input: z.string().optional().default(''),
  seo_title: z.string().optional().default(''),
  seo_description: z.string().optional().default(''),
  status: z.enum(['draft', 'published']).default('draft'),
  published_at: z.string().optional().default(''),
});

export const socialLinkSchema = z.object({
  platform: z.string().min(1, 'Platform is required'),
  label: z.string().min(1, 'Label is required'),
  username: z.string().optional().default(''),
  url: z.string().url('Must be a valid URL'),
  icon: z.string().optional().default('link'),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const settingsSchema = z.object({
  site_title: z.string().min(2, 'Site title is required'),
  site_description: z.string().min(5, 'Site description is required'),
  seo_keywords_input: z.string().optional().default(''),
  og_image_url: z.string().optional().default(''),
  favicon_url: z.string().optional().default(''),
  logo_url: z.string().optional().default(''),
  default_theme: z.enum(['light', 'dark', 'system']).default('dark'),
  primary_color: z.string().default('#10b981'),
  maintenance_mode: z.boolean().default(false),
  analytics_enabled: z.boolean().default(true),
});
