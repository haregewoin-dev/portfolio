'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  Bold,
  Italic,
  Heading2,
  Code,
  Link2,
  FolderPlus,
} from 'lucide-react';
import { z } from 'zod';
import { blogApi } from '@/lib/api/services';
import { blogPostSchema } from '@/lib/validations/admin';
import type { BlogPost } from '@/types/admin';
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

type BlogFormValues = z.infer<typeof blogPostSchema>;

export default function BlogManagementPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);

  const { data: postsData, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-blog-posts', { search, statusFilter }],
    queryFn: () => blogApi.listPosts({ search, status: statusFilter }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-blog-categories'],
    queryFn: blogApi.listCategories,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BlogFormValues>({
    resolver: zodResolver(blogPostSchema) as never,
    defaultValues: {
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      cover_image: '',
      category_id: '',
      tags_input: '',
      seo_title: '',
      seo_description: '',
      status: 'draft',
      published_at: '',
    },
  });

  const contentVal = watch('content');
  const titleVal = watch('title');

  function appendMarkdown(snippet: string) {
    setValue('content', `${contentVal || ''}${contentVal ? '\n' : ''}${snippet}`);
  }

  function openCreate() {
    setEditing(null);
    reset({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      cover_image: '',
      category_id: '',
      tags_input: '',
      seo_title: '',
      seo_description: '',
      status: 'draft',
      published_at: '',
    });
    setModalOpen(true);
  }

  function openEdit(post: BlogPost) {
    setEditing(post);
    reset({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || '',
      content: post.content,
      cover_image: post.cover_image || '',
      category_id: post.category_id || '',
      tags_input: (post.tags ?? []).join(', '),
      seo_title: post.seo_title || '',
      seo_description: post.seo_description || '',
      status: post.status,
      published_at: post.published_at ? post.published_at.slice(0, 16) : '',
    });
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (values: BlogFormValues) => {
      const { tags_input, ...rest } = values;
      const payload = {
        ...rest,
        category_id: rest.category_id || null,
        published_at: rest.published_at ? new Date(rest.published_at).toISOString() : null,
        tags: (tags_input || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      return editing
        ? blogApi.updatePost(editing.id, payload)
        : blogApi.createPost(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setModalOpen(false);
      toast({ title: editing ? 'Article updated' : 'Article created' });
    },
    onError: (err) =>
      toast({ title: 'Save failed', description: (err as Error).message, variant: 'error' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => blogApi.deletePost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog-posts'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setDeleteTarget(null);
      toast({ title: 'Article deleted' });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: (name: string) => blogApi.createCategory({ name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-blog-categories'] });
      setNewCategoryName('');
      toast({ title: 'Category created' });
    },
  });

  const posts = postsData?.items ?? [];

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-64">
              <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                className="pl-9"
              />
            </div>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-36"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setCategoryModalOpen(true)}>
              <FolderPlus className="h-4 w-4" /> Categories
            </Button>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> New Article
            </Button>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
      ) : posts.length === 0 ? (
        <EmptyState
          title="No blog articles yet"
          description="Write technical articles, tutorials, and security deep-dives."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Write First Article
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {posts.map((post) => (
            <Card key={post.id} className="overflow-hidden flex flex-col">
              {post.cover_image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.cover_image}
                  alt={post.title}
                  className="h-40 w-full object-cover border-b border-zinc-200 dark:border-zinc-800"
                />
              )}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant={post.status === 'published' ? 'success' : 'warning'}>
                      {post.status}
                    </Badge>
                    {post.blog_categories?.name && (
                      <span className="text-[11px] text-emerald-500 font-medium">
                        {post.blog_categories.name}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-semibold line-clamp-2">{post.title}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
                    {post.excerpt || post.content}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
                  <span className="text-[11px] text-zinc-400">
                    {post.published_at ? post.published_at.slice(0, 10) : 'Unpublished'}
                  </span>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(post)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-red-500"
                      onClick={() => setDeleteTarget(post)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Article Editor Dialog */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Article' : 'Create Blog Article'}
        maxWidth="max-w-4xl"
      >
        <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Article Title" error={errors.title?.message}>
              <Input {...register('title')} placeholder="Securing JWTs in Next.js" />
            </Field>
            <Field label="Slug (optional)">
              <Input {...register('slug')} placeholder="securing-jwts-nextjs" />
            </Field>
            <Field label="Category">
              <Select {...register('category_id')}>
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status">
              <Select {...register('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </Select>
            </Field>
            <Field label="Tags" hint="Comma-separated">
              <Input {...register('tags_input')} placeholder="nextjs, security, jwt" />
            </Field>
            <Field label="Publication Date">
              <Input type="datetime-local" {...register('published_at')} />
            </Field>
          </div>

          <Field label="Cover Image">
            <FileUploadField
              value={watch('cover_image')}
              onChange={(url) => setValue('cover_image', url)}
              folder="blog"
            />
          </Field>

          <Field label="Excerpt">
            <Textarea rows={2} {...register('excerpt')} placeholder="Brief summary..." />
          </Field>

          {/* Rich Text / Markdown Editor Toolbar */}
          <Field label="Article Content (Rich Markdown)" error={errors.content?.message}>
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-1">
                  <Button type="button" size="icon" variant="ghost" onClick={() => appendMarkdown('## Heading')}>
                    <Heading2 className="h-4 w-4" />
                  </Button>
                  <Button type="button" size="icon" variant="ghost" onClick={() => appendMarkdown('**bold text**')}>
                    <Bold className="h-4 w-4" />
                  </Button>
                  <Button type="button" size="icon" variant="ghost" onClick={() => appendMarkdown('*italic text*')}>
                    <Italic className="h-4 w-4" />
                  </Button>
                  <Button type="button" size="icon" variant="ghost" onClick={() => appendMarkdown('```ts\n// code\n```')}>
                    <Code className="h-4 w-4" />
                  </Button>
                  <Button type="button" size="icon" variant="ghost" onClick={() => appendMarkdown('[Link](https://)')}>
                    <Link2 className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setPreviewOpen(true)}
                >
                  <Eye className="h-3.5 w-3.5" /> Preview
                </Button>
              </div>
              <Textarea
                rows={10}
                {...register('content')}
                className="border-0 rounded-none focus:ring-0 font-mono text-xs"
                placeholder="Write your article content..."
              />
            </div>
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <Field label="SEO Title">
              <Input {...register('seo_title')} />
            </Field>
            <Field label="SEO Description">
              <Input {...register('seo_description')} />
            </Field>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {editing ? 'Update Article' : 'Create Article'}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Article Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={titleVal || 'Article Preview'}
        maxWidth="max-w-3xl"
      >
        <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap text-sm leading-relaxed">
          {contentVal || 'Nothing to preview yet.'}
        </div>
      </Dialog>

      {/* Categories Dialog */}
      <Dialog
        open={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        title="Manage Blog Categories"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="New category name..."
            />
            <Button
              onClick={() => newCategoryName.trim() && createCategoryMutation.mutate(newCategoryName.trim())}
              loading={createCategoryMutation.isPending}
            >
              Add
            </Button>
          </div>
          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-sm"
              >
                <span>{cat.name}</span>
                <span className="text-xs text-zinc-400">/{cat.slug}</span>
              </div>
            ))}
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Article"
        description={`Delete "${deleteTarget?.title}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
