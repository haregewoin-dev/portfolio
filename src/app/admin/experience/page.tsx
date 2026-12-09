'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Briefcase, Calendar } from 'lucide-react';
import { z } from 'zod';
import { experienceApi } from '@/lib/api/services';
import { experienceSchema } from '@/lib/validations/admin';
import type { Experience } from '@/types/admin';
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

type ExperienceFormValues = z.infer<typeof experienceSchema>;

export default function ExperienceManagementPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Experience | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Experience | null>(null);

  const { data: items = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-experience'],
    queryFn: experienceApi.list,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ExperienceFormValues>({
    resolver: zodResolver(experienceSchema) as never,
    defaultValues: {
      job_title: '',
      company_name: '',
      company_logo: '',
      employment_type: 'Full-time',
      location: '',
      start_date: '',
      end_date: '',
      is_current: false,
      description: '',
      technologies_input: '',
    },
  });

  const isCurrent = watch('is_current');

  function openCreate() {
    setEditing(null);
    reset({
      job_title: '',
      company_name: '',
      company_logo: '',
      employment_type: 'Full-time',
      location: '',
      start_date: '',
      end_date: '',
      is_current: false,
      description: '',
      technologies_input: '',
    });
    setModalOpen(true);
  }

  function openEdit(item: Experience) {
    setEditing(item);
    reset({
      job_title: item.job_title,
      company_name: item.company_name,
      company_logo: item.company_logo || '',
      employment_type: item.employment_type,
      location: item.location || '',
      start_date: item.start_date?.slice(0, 10) || '',
      end_date: item.end_date?.slice(0, 10) || '',
      is_current: item.is_current,
      description: item.description,
      technologies_input: (item.technologies ?? []).join(', '),
    });
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (values: ExperienceFormValues) => {
      const { technologies_input, ...rest } = values;
      const payload = {
        ...rest,
        end_date: rest.is_current ? null : rest.end_date || null,
        technologies: (technologies_input || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      return editing
        ? experienceApi.update(editing.id, payload)
        : experienceApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experience'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setModalOpen(false);
      toast({ title: editing ? 'Experience updated' : 'Experience added' });
    },
    onError: (err) =>
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unable to save experience',
        variant: 'error',
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => experienceApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-experience'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setDeleteTarget(null);
      toast({ title: 'Experience removed' });
    },
  });

  if (isLoading) return <LoadingSkeleton rows={4} />;
  if (error) return <ErrorState message={(error as Error).message} onRetry={() => refetch()} />;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Timeline of your professional roles, companies, and technologies.
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Experience
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No work experience yet"
          description="Add your professional roles to build your career timeline."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add Experience
            </Button>
          }
        />
      ) : (
        <div className="relative border-l-2 border-zinc-200 dark:border-zinc-800 ml-4 pl-8 space-y-6">
          {items.map((item) => (
            <Card key={item.id} className="p-6 relative">
              <span className="absolute -left-[41px] top-7 h-4 w-4 rounded-full bg-emerald-500 ring-4 ring-zinc-50 dark:ring-zinc-950" />
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center overflow-hidden shrink-0">
                    {item.company_logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.company_logo} alt={item.company_name} className="h-full w-full object-cover" />
                    ) : (
                      <Briefcase className="h-5 w-5 text-emerald-500" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold">{item.job_title}</h3>
                      <Badge variant="info">{item.employment_type}</Badge>
                      {item.is_current && <Badge variant="success">Current</Badge>}
                    </div>
                    <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                      {item.company_name}
                    </p>
                    <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.start_date?.slice(0, 7)} — {item.is_current ? 'Present' : item.end_date?.slice(0, 7) || 'N/A'}
                    </p>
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

              <p className="text-sm text-zinc-600 dark:text-zinc-300 mt-4 whitespace-pre-line">
                {item.description}
              </p>

              {(item.technologies ?? []).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {item.technologies.map((tech) => (
                    <Badge key={tech} variant="neutral">
                      {tech}
                    </Badge>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Experience' : 'Add Work Experience'}
      >
        <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Job Title" error={errors.job_title?.message}>
              <Input {...register('job_title')} placeholder="Senior Full-Stack Engineer" />
            </Field>
            <Field label="Company Name" error={errors.company_name?.message}>
              <Input {...register('company_name')} placeholder="Acme Corp" />
            </Field>
            <Field label="Employment Type">
              <Select {...register('employment_type')}>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Freelance">Freelance</option>
                <option value="Internship">Internship</option>
              </Select>
            </Field>
            <Field label="Location">
              <Input {...register('location')} placeholder="Remote / Addis Ababa" />
            </Field>
            <Field label="Start Date" error={errors.start_date?.message}>
              <Input type="date" {...register('start_date')} />
            </Field>
            <Field label="End Date">
              <Input type="date" {...register('end_date')} disabled={isCurrent} />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" {...register('is_current')} className="accent-emerald-500" />
            I am currently working in this role
          </label>

          <Field label="Company Logo">
            <FileUploadField
              value={watch('company_logo')}
              onChange={(url) => setValue('company_logo', url)}
              folder="companies"
            />
          </Field>

          <Field label="Job Description" error={errors.description?.message}>
            <Textarea rows={4} {...register('description')} />
          </Field>

          <Field label="Technologies Used" hint="Comma-separated">
            <Input {...register('technologies_input')} placeholder="Next.js, NestJS, PostgreSQL" />
          </Field>

          <div className="flex justify-end gap-3 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {editing ? 'Update Experience' : 'Create Experience'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Experience"
        description={`Remove "${deleteTarget?.job_title}" at "${deleteTarget?.company_name}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
