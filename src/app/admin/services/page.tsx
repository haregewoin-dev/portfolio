'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Layers } from 'lucide-react';
import { z } from 'zod';
import { servicesApi } from '@/lib/api/services';
import { serviceSchema } from '@/lib/validations/admin';
import type { ServiceItem } from '@/types/admin';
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
  Textarea,
} from '@/components/admin/ui/primitives';

type ServiceFormValues = z.infer<typeof serviceSchema>;

export default function ServicesManagementPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceItem | null>(null);

  const { data: items = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-services'],
    queryFn: servicesApi.list,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema) as never,
    defaultValues: { title: '', description: '', icon: 'layers', display_order: 0, is_active: true },
  });

  function openCreate() {
    setEditing(null);
    reset({ title: '', description: '', icon: 'layers', display_order: 0, is_active: true });
    setModalOpen(true);
  }

  function openEdit(item: ServiceItem) {
    setEditing(item);
    reset({
      title: item.title,
      description: item.description,
      icon: item.icon || 'layers',
      display_order: item.display_order,
      is_active: item.is_active,
    });
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (v: ServiceFormValues) =>
      editing ? servicesApi.update(editing.id, v) : servicesApi.create(v),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
      setModalOpen(false);
      toast({ title: editing ? 'Service updated' : 'Service created' });
    },
    onError: (err) =>
      toast({ title: 'Save failed', description: (err as Error).message, variant: 'error' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => servicesApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-services'] });
      setDeleteTarget(null);
      toast({ title: 'Service deleted' });
    },
  });

  if (isLoading) return <LoadingSkeleton rows={4} />;
  if (error) return <ErrorState message={(error as Error).message} onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Manage the services displayed on your portfolio.
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Service
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Add services such as Full-Stack Development, Security Audits, or API Architecture."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add Service
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <Card key={item.id} className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                    <Layers className="h-5 w-5" />
                  </div>
                  <Badge variant={item.is_active ? 'success' : 'neutral'}>
                    {item.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <h3 className="text-base font-semibold">{item.title}</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <span className="text-[11px] text-zinc-400">Order #{item.display_order}</span>
                <div className="flex gap-1">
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
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Service' : 'Add Service'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
          <Field label="Service Title" error={errors.title?.message}>
            <Input {...register('title')} placeholder="Secure Web Architecture" />
          </Field>
          <Field label="Description" error={errors.description?.message}>
            <Textarea rows={3} {...register('description')} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Icon Name">
              <Input {...register('icon')} placeholder="shield" />
            </Field>
            <Field label="Display Order">
              <Input type="number" {...register('display_order')} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" {...register('is_active')} className="accent-emerald-500" />
            Active on portfolio
          </label>
          <div className="flex justify-end gap-3 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              Save Service
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Service"
        description={`Delete "${deleteTarget?.title}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
