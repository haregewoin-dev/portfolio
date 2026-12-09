'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, GraduationCap, ExternalLink } from 'lucide-react';
import { z } from 'zod';
import { educationApi } from '@/lib/api/services';
import { educationSchema } from '@/lib/validations/admin';
import type { Education } from '@/types/admin';
import { useAdminUI } from '@/components/admin/providers/AdminProviders';
import {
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

type EducationFormValues = z.infer<typeof educationSchema>;

export default function EducationManagementPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Education | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Education | null>(null);

  const { data: items = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-education'],
    queryFn: educationApi.list,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EducationFormValues>({
    resolver: zodResolver(educationSchema) as never,
    defaultValues: {
      institution_name: '',
      degree: '',
      field_of_study: '',
      start_year: 2021,
      graduation_year: 2025,
      description: '',
      certificate_url: '',
    },
  });

  function openCreate() {
    setEditing(null);
    reset({
      institution_name: '',
      degree: '',
      field_of_study: '',
      start_year: 2021,
      graduation_year: 2025,
      description: '',
      certificate_url: '',
    });
    setModalOpen(true);
  }

  function openEdit(item: Education) {
    setEditing(item);
    reset({
      institution_name: item.institution_name,
      degree: item.degree,
      field_of_study: item.field_of_study,
      start_year: item.start_year,
      graduation_year: item.graduation_year ?? undefined,
      description: item.description || '',
      certificate_url: item.certificate_url || '',
    });
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (values: EducationFormValues) => {
      const payload = {
        ...values,
        certificate_url: values.certificate_url || undefined,
      };
      return editing
        ? educationApi.update(editing.id, payload)
        : educationApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-education'] });
      setModalOpen(false);
      toast({ title: editing ? 'Education updated' : 'Education added' });
    },
    onError: (err) =>
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unable to save education',
        variant: 'error',
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => educationApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-education'] });
      setDeleteTarget(null);
      toast({ title: 'Education entry deleted' });
    },
  });

  if (isLoading) return <LoadingSkeleton rows={4} />;
  if (error) return <ErrorState message={(error as Error).message} onRetry={() => refetch()} />;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Manage degrees, institutions, certifications, and academic achievements.
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Education
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No education entries"
          description="Add your degrees and certifications."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add Education
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id} className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-11 w-11 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold">
                      {item.degree} in {item.field_of_study}
                    </h3>
                    <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                      {item.institution_name}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">
                      {item.start_year} — {item.graduation_year || 'Present'}
                    </p>
                    {item.description && (
                      <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-3">
                        {item.description}
                      </p>
                    )}
                    {item.certificate_url && (
                      <a
                        href={item.certificate_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-emerald-500 hover:underline mt-2"
                      >
                        View Certificate <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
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
        title={editing ? 'Edit Education' : 'Add Education'}
      >
        <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
          <Field label="Institution Name" error={errors.institution_name?.message}>
            <Input {...register('institution_name')} placeholder="Addis Ababa Science & Technology University" />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Degree" error={errors.degree?.message}>
              <Input {...register('degree')} placeholder="BSc" />
            </Field>
            <Field label="Field of Study" error={errors.field_of_study?.message}>
              <Input {...register('field_of_study')} placeholder="Software Engineering" />
            </Field>
            <Field label="Start Year" error={errors.start_year?.message}>
              <Input type="number" {...register('start_year')} />
            </Field>
            <Field label="Graduation Year" error={errors.graduation_year?.message}>
              <Input type="number" {...register('graduation_year')} />
            </Field>
          </div>
          <Field label="Certificate URL" error={errors.certificate_url?.message}>
            <Input {...register('certificate_url')} placeholder="https://..." />
          </Field>
          <Field label="Description">
            <Textarea rows={3} {...register('description')} />
          </Field>
          <div className="flex justify-end gap-3 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {editing ? 'Update Education' : 'Create Education'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Education"
        description={`Remove "${deleteTarget?.degree}" from "${deleteTarget?.institution_name}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
