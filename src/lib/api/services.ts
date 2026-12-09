import { apiRequest } from './client';
import type {
  AnalyticsOverview,
  BlogCategory,
  BlogPost,
  ContactMessage,
  Education,
  Experience,
  MediaFile,
  PaginatedResult,
  Profile,
  ProjectItem,
  ServiceItem,
  SiteSettings,
  Skill,
  SocialLink,
  Testimonial,
} from '@/types/admin';

function toQueryString(params: Record<string, string | number | boolean | undefined>) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '' && value !== 'all') {
      search.set(key, String(value));
    }
  });
  const str = search.toString();
  return str ? `?${str}` : '';
}

export const analyticsApi = {
  getOverview: () => apiRequest<AnalyticsOverview>('/analytics/overview'),
};

export const profileApi = {
  get: () => apiRequest<Profile | null>('/profile'),
  update: (payload: Partial<Profile>) =>
    apiRequest<Profile>('/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

export const projectsApi = {
  list: (params: Record<string, string | number | boolean | undefined> = {}) =>
    apiRequest<PaginatedResult<ProjectItem>>(`/projects${toQueryString(params)}`),
  get: (id: string) => apiRequest<ProjectItem>(`/projects/${id}`),
  create: (payload: Partial<ProjectItem>) =>
    apiRequest<ProjectItem>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Partial<ProjectItem>) =>
    apiRequest<ProjectItem>(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  remove: (id: string) =>
    apiRequest<{ deleted: boolean; id: string }>(`/projects/${id}`, {
      method: 'DELETE',
    }),
};

export const skillsApi = {
  list: () => apiRequest<Skill[]>('/skills'),
  create: (payload: Partial<Skill>) =>
    apiRequest<Skill>('/skills', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<Skill>) =>
    apiRequest<Skill>(`/skills/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/skills/${id}`, { method: 'DELETE' }),
};

export const experienceApi = {
  list: () => apiRequest<Experience[]>('/experience'),
  create: (payload: Partial<Experience>) =>
    apiRequest<Experience>('/experience', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<Experience>) =>
    apiRequest<Experience>(`/experience/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/experience/${id}`, { method: 'DELETE' }),
};

export const educationApi = {
  list: () => apiRequest<Education[]>('/education'),
  create: (payload: Partial<Education>) =>
    apiRequest<Education>('/education', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<Education>) =>
    apiRequest<Education>(`/education/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/education/${id}`, { method: 'DELETE' }),
};

export const servicesApi = {
  list: () => apiRequest<ServiceItem[]>('/services'),
  create: (payload: Partial<ServiceItem>) =>
    apiRequest<ServiceItem>('/services', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<ServiceItem>) =>
    apiRequest<ServiceItem>(`/services/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/services/${id}`, { method: 'DELETE' }),
};

export const testimonialsApi = {
  list: () => apiRequest<Testimonial[]>('/testimonials'),
  create: (payload: Partial<Testimonial>) =>
    apiRequest<Testimonial>('/testimonials', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<Testimonial>) =>
    apiRequest<Testimonial>(`/testimonials/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/testimonials/${id}`, { method: 'DELETE' }),
};

export const blogApi = {
  listPosts: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<PaginatedResult<BlogPost>>(`/blog/posts${toQueryString(params)}`),
  createPost: (payload: Partial<BlogPost>) =>
    apiRequest<BlogPost>('/blog/posts', { method: 'POST', body: JSON.stringify(payload) }),
  updatePost: (id: string, payload: Partial<BlogPost>) =>
    apiRequest<BlogPost>(`/blog/posts/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deletePost: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/blog/posts/${id}`, { method: 'DELETE' }),
  listCategories: () => apiRequest<BlogCategory[]>('/blog/categories'),
  createCategory: (payload: Partial<BlogCategory>) =>
    apiRequest<BlogCategory>('/blog/categories', { method: 'POST', body: JSON.stringify(payload) }),
  deleteCategory: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/blog/categories/${id}`, { method: 'DELETE' }),
};

export const contactApi = {
  list: (params: Record<string, string | number | undefined> = {}) =>
    apiRequest<PaginatedResult<ContactMessage>>(`/contact${toQueryString(params)}`),
  update: (id: string, payload: Partial<ContactMessage>) =>
    apiRequest<ContactMessage>(`/contact/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/contact/${id}`, { method: 'DELETE' }),
};

export const mediaApi = {
  list: (params: Record<string, string | undefined> = {}) =>
    apiRequest<MediaFile[]>(`/media${toQueryString(params)}`),
  upload: (file: File, folder = 'general') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return apiRequest<MediaFile>('/media/upload', {
      method: 'POST',
      body: formData,
    });
  },
  remove: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/media/${id}`, { method: 'DELETE' }),
};

export const settingsApi = {
  get: () => apiRequest<SiteSettings>('/settings'),
  update: (payload: Partial<SiteSettings>) =>
    apiRequest<SiteSettings>('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
};

export const socialLinksApi = {
  list: () => apiRequest<SocialLink[]>('/social-links'),
  create: (payload: Partial<SocialLink>) =>
    apiRequest<SocialLink>('/social-links', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id: string, payload: Partial<SocialLink>) =>
    apiRequest<SocialLink>(`/social-links/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/social-links/${id}`, { method: 'DELETE' }),
};
