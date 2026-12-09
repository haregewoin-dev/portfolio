'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  Star,
  Globe,
  Github,
  ExternalLink,
  ImagePlus,
  X,
} from 'lucide-react';
import { z } from 'zod';
import { mediaApi, projectsApi } from '@/lib/api/services';
import { projectSchema } from '@/lib/validations/admin';
import type { ProjectImage, ProjectItem } from '@/types/admin';
import { useAdminUI } from '@/components/admin/providers/AdminProviders';
import { FileUploadField } from '@/components/admin/ui/FileUploadField';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  LoadingSkeleton,
  Select,
  Textarea,
} from '@/components/admin/ui/primitives';

type ProjectFormValues = z.infer<typeof projectSchema>;

export default function ProjectsManagementPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [galleryImages, setGalleryImages] = useState<ProjectImage[]>([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-projects', { search, category, status, sortBy, page }],
    queryFn: () =>
      projectsApi.list({ search, category, status, sortBy, sortOrder: 'desc', page, limit: 9 }),
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema) as never,
    defaultValues: {
      title: '',
      slug: '',
      description: '',
      content: '',
      category: 'Full-Stack',
      status: 'completed',
      tech_stack_input: '',
      github_url: '',
      live_url: '',
      image_url: '',
      security_notes: '',
      completion_date: '',
      is_published: false,
      is_featured: false,
    },
  });

  function openCreate() {
    setEditing(null);
    setGalleryImages([]);
    reset({
      title: '',
      slug: '',
      description: '',
      content: '',
      category: 'Full-Stack',
      status: 'completed',
      tech_stack_input: '',
      github_url: '',
      live_url: '',
      image_url: '',
      security_notes: '',
      completion_date: '',
      is_published: false,
      is_featured: false,
    });
    setModalOpen(true);
  }

  function openEdit(project: ProjectItem) {
    setEditing(project);
    setGalleryImages(project.project_images ?? []);
    reset({
      title: project.title,
      slug: project.slug,
      description: project.description,
      content: project.content || '',
      category: project.category || 'Full-Stack',
      status: project.status || 'completed',
      tech_stack_input: (project.tech_stack ?? []).join(', '),
      github_url: project.github_url || '',
      live_url: project.live_url || '',
      image_url: project.image_url || '',
      security_notes: project.security_notes || '',
      completion_date: project.completion_date ? project.completion_date.slice(0, 10) : '',
      is_published: project.is_published,
      is_featured: project.is_featured,
    });
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (values: ProjectFormValues) => {
      const { tech_stack_input, ...rest } = values;
      const payload = {
        ...rest,
        tech_stack: (tech_stack_input || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        github_url: rest.github_url || undefined,
        live_url: rest.live_url || undefined,
        images: galleryImages,
      };
      return editing
        ? projectsApi.update(editing.id, payload)
        : projectsApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setModalOpen(false);
      toast({
        title: editing ? 'Project updated' : 'Project created',
        description: 'Changes saved to your portfolio.',
      });
    },
    onError: (err) =>
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Error saving project',
        variant: 'error',
      }),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<ProjectItem> }) =>
      projectsApi.update(id, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => projectsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setDeleteTarget(null);
      toast({ title: 'Project deleted' });
    },
    onError: (err) =>
      toast({
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Unable to delete project',
        variant: 'error',
      }),
  });

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    try {
      const uploaded: ProjectImage[] = [];
      for (const file of Array.from(files)) {
        const res = await mediaApi.upload(file, 'projects');
        uploaded.push({ image_url: res.public_url, caption: file.name });
      }
      setGalleryImages((prev) => [...prev, ...uploaded]);
      toast({ title: 'Gallery updated', description: `${uploaded.length} image(s) uploaded.` });
    } catch (err) {
      toast({
        title: 'Gallery upload failed',
        description: err instanceof Error ? err.message : 'Upload failed',
        variant: 'error',
      });
    } finally {
      setUploadingGallery(false);
    }
  }

  const projects = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search projects..."
                className="pl-9"
              />
            </div>

            <Select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="w-36"
            >
              <option value="all">All Categories</option>
              <option value="Full-Stack">Full-Stack</option>
              <option value="Security">Security</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="DevOps">DevOps</option>
            </Select>

            <Select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-36"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="in_progress">In Progress</option>
              <option value="maintenance">Maintenance</option>
              <option value="archived">Archived</option>
            </Select>

            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-36"
            >
              <option value="created_at">Newest First</option>
              <option value="title">Title (A-Z)</option>
              <option value="completion_date">Completion Date</option>
              <option value="display_order">Display Order</option>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-zinc-200 dark:border-zinc-800 p-0.5">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${
                  viewMode === 'grid'
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-lg ${
                  viewMode === 'table'
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
                aria-label="Table view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> New Project
            </Button>
          </div>
        </div>
      </Card>

      {/* Content */}
      {isLoading ? (
        <LoadingSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Try adjusting your filters or create a new portfolio project."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Create Project
            </Button>
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((project) => (
            <Card key={project.id} className="overflow-hidden flex flex-col">
              <div className="relative h-44 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                {project.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.image_url}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-xs text-zinc-400">
                    No Thumbnail
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-1.5">
                  <Badge variant={project.is_published ? 'success' : 'warning'}>
                    {project.is_published ? 'Published' : 'Draft'}
                  </Badge>
                  {project.is_featured && <Badge variant="info">Featured</Badge>}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-emerald-500">
                      {project.category}
                    </span>
                    <span className="text-[11px] text-zinc-400 capitalize">
                      {project.status?.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold mt-1 line-clamp-1">{project.title}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {(project.tech_stack ?? []).slice(0, 4).map((t) => (
                      <Badge key={t} variant="neutral">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      title={project.is_published ? 'Unpublish' : 'Publish'}
                      onClick={() =>
                        toggleMutation.mutate({
                          id: project.id,
                          patch: { is_published: !project.is_published },
                        })
                      }
                    >
                      <Globe
                        className={`h-4 w-4 ${
                          project.is_published ? 'text-emerald-500' : 'text-zinc-400'
                        }`}
                      />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      title={project.is_featured ? 'Unfeature' : 'Feature'}
                      onClick={() =>
                        toggleMutation.mutate({
                          id: project.id,
                          patch: { is_featured: !project.is_featured },
                        })
                      }
                    >
                      <Star
                        className={`h-4 w-4 ${
                          project.is_featured ? 'text-amber-400 fill-amber-400' : 'text-zinc-400'
                        }`}
                      />
                    </Button>
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 text-zinc-400 hover:text-zinc-100"
                      >
                        <Github className="h-4 w-4" />
                      </a>
                    )}
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 text-zinc-400 hover:text-zinc-100"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(project)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-red-500 hover:bg-red-500/10"
                      onClick={() => setDeleteTarget(project)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
              <tr>
                <th className="py-3.5 px-4 font-medium">Project</th>
                <th className="py-3.5 px-4 font-medium">Category</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium">Visibility</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {projects.map((project) => (
                <tr key={project.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                  <td className="py-3.5 px-4">
                    <p className="font-medium">{project.title}</p>
                    <p className="text-xs text-zinc-400 truncate max-w-xs">{project.description}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">{project.category}</td>
                  <td className="py-3.5 px-4 text-xs capitalize">
                    {project.status?.replace('_', ' ')}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex gap-1.5">
                      <Badge variant={project.is_published ? 'success' : 'warning'}>
                        {project.is_published ? 'Published' : 'Draft'}
                      </Badge>
                      {project.is_featured && <Badge variant="info">Featured</Badge>}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-1">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(project)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-500"
                      onClick={() => setDeleteTarget(project)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>
            Page {page} of {totalPages} ({data?.total ?? 0} total)
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Project' : 'Create New Project'}
        description="Configure project details, media, tech stack, and publishing options."
        maxWidth="max-w-3xl"
      >
        <form
          onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Project Title" error={errors.title?.message}>
              <Input {...register('title')} placeholder="Sentinel Auth Gateway" />
            </Field>
            <Field label="Slug (optional)" hint="Auto-generated from title if empty">
              <Input {...register('slug')} placeholder="sentinel-auth-gateway" />
            </Field>
            <Field label="Category" error={errors.category?.message}>
              <Select {...register('category')}>
                <option value="Full-Stack">Full-Stack</option>
                <option value="Security">Security</option>
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="DevOps">DevOps</option>
              </Select>
            </Field>
            <Field label="Project Status" error={errors.status?.message}>
              <Select {...register('status')}>
                <option value="completed">Completed</option>
                <option value="in_progress">In Progress</option>
                <option value="maintenance">Maintenance</option>
                <option value="archived">Archived</option>
              </Select>
            </Field>
            <Field label="GitHub URL" error={errors.github_url?.message}>
              <Input {...register('github_url')} placeholder="https://github.com/..." />
            </Field>
            <Field label="Live Demo URL" error={errors.live_url?.message}>
              <Input {...register('live_url')} placeholder="https://..." />
            </Field>
            <Field label="Completion Date">
              <Input type="date" {...register('completion_date')} />
            </Field>
            <Field label="Technologies Used" hint="Comma-separated (e.g. Next.js, NestJS, Supabase)">
              <Input {...register('tech_stack_input')} placeholder="Next.js, TypeScript, Supabase" />
            </Field>
          </div>

          <Field label="Short Description" error={errors.description?.message}>
            <Textarea rows={3} {...register('description')} />
          </Field>

          <Field label="Security Notes / Architecture Highlights">
            <Textarea rows={2} {...register('security_notes')} placeholder="RBAC, JWT rotation, RLS..." />
          </Field>

          <Field label="Project Thumbnail">
            <FileUploadField
              value={watch('image_url')}
              onChange={(url) => setValue('image_url', url)}
              folder="projects"
            />
          </Field>

          {/* Multiple Gallery Images */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Additional Project Gallery Images
            </label>
            <div className="flex flex-wrap gap-3">
              {galleryImages.map((img, idx) => (
                <div
                  key={`${img.image_url}-${idx}`}
                  className="relative h-20 w-28 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.image_url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              <label className="h-20 w-28 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 flex flex-col items-center justify-center text-xs text-zinc-400 hover:border-emerald-500 cursor-pointer">
                <ImagePlus className="h-5 w-5 mb-1" />
                <span>{uploadingGallery ? 'Uploading...' : 'Add Images'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleGalleryUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" {...register('is_published')} className="accent-emerald-500" />
              Publish to portfolio
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" {...register('is_featured')} className="accent-emerald-500" />
              Mark as featured
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {editing ? 'Update Project' : 'Create Project'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
