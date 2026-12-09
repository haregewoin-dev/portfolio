'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Share2, ExternalLink } from 'lucide-react';
import { z } from 'zod';
import { socialLinksApi } from '@/lib/api/services';
import { socialLinkSchema } from '@/lib/validations/admin';
import type { SocialLink } from '@/types/admin';
import { useAdminUI } from '@/components/admin/providers/AdminProviders';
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
} from '@/components/admin/ui/primitives';

type SocialFormValues = z.infer<typeof socialLinkSchema>;

export default function SocialLinksPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SocialLink | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SocialLink | null>(null);

  const { data: items = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-social-links'],
    queryFn: socialLinksApi.list,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SocialFormValues>({
    resolver: zodResolver(socialLinkSchema) as never,
    defaultValues: {
      platform: 'GitHub',
      label: 'GitHub',
      username: '',
      url: '',
      icon: 'github',
      display_order: 0,
      is_active: true,
    },
  });

  function openCreate() {
    setEditing(null);
    reset({
      platform: '',
      label: '',
      username: '',
      url: '',
      icon: 'link',
      display_order: items.length,
      is_active: true,
    });
    setModalOpen(true);
  }

  function openEdit(item: SocialLink) {
    setEditing(item);
    reset({
      platform: item.platform,
      label: item.label,
      username: item.username || '',
      url: item.url,
      icon: item.icon || 'link',
      display_order: item.display_order,
      is_active: item.is_active,
    });
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (v: SocialFormValues) =>
      editing ? socialLinksApi.update(editing.id, v) : socialLinksApi.create(v),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-social-links'] });
      setModalOpen(false);
      toast({ title: editing ? 'Social link updated' : 'Social link added' });
    },
    onError: (err) =>
      toast({ title: 'Save failed', description: (err as Error).message, variant: 'error' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => socialLinksApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-social-links'] });
      setDeleteTarget(null);
      toast({ title: 'Social link deleted' });
    },
  });

  if (isLoading) return <LoadingSkeleton rows={4} />;
  if (error) return <ErrorState message={(error as Error).message} onRetry={() => refetch()} />;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Manage your GitHub, LinkedIn, X/Twitter, and other social profiles.
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Social Link
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No social links yet"
          description="Add links to your GitHub, LinkedIn, or developer profiles."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add Social Link
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                  <Share2 className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{item.platform}</span>
                    <Badge variant={item.is_active ? 'success' : 'neutral'}>
                      {item.is_active ? 'Active' : 'Hidden'}
                    </Badge>
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-zinc-400 hover:text-emerald-500 flex items-center gap-1 truncate"
                  >
                    {item.username ? `@${item.username} • ` : ''}
                    {item.url}
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button size="icon" variant="ghost" onClick={() => openEdit(item)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-red-500"
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Social Link' : 'Add Social Link'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Platform" error={errors.platform?.message}>
              <Input {...register('platform')} placeholder="GitHub" />
            </Field>
            <Field label="Display Label" error={errors.label?.message}>
              <Input {...register('label')} placeholder="Source Code" />
            </Field>
          </div>
          <Field label="Username">
            <Input {...register('username')} placeholder="haregewoin" />
          </Field>
          <Field label="Profile URL" error={errors.url?.message}>
            <Input {...register('url')} placeholder="https://github.com/..." />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Icon">
              <Input {...register('icon')} placeholder="github" />
            </Field>
            <Field label="Display Order">
              <Input type="number" {...register('display_order')} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" {...register('is_active')} className="accent-emerald-500" />
            Active
          </label>
          <div className="flex justify-end gap-3 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              Save Link
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Social Link"
        description={`Delete "${deleteTarget?.platform}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
