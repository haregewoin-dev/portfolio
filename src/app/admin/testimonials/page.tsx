'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Star, Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';
import { testimonialsApi } from '@/lib/api/services';
import { testimonialSchema } from '@/lib/validations/admin';
import type { Testimonial } from '@/types/admin';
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
  Textarea,
} from '@/components/admin/ui/primitives';

type TestimonialFormValues = z.infer<typeof testimonialSchema>;

export default function TestimonialsManagementPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);

  const { data: items = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-testimonials'],
    queryFn: testimonialsApi.list,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TestimonialFormValues>({
    resolver: zodResolver(testimonialSchema) as never,
    defaultValues: {
      client_name: '',
      client_position: '',
      company: '',
      client_image: '',
      content: '',
      rating: 5,
      is_visible: true,
    },
  });

  function openCreate() {
    setEditing(null);
    reset({
      client_name: '',
      client_position: '',
      company: '',
      client_image: '',
      content: '',
      rating: 5,
      is_visible: true,
    });
    setModalOpen(true);
  }

  function openEdit(item: Testimonial) {
    setEditing(item);
    reset({
      client_name: item.client_name,
      client_position: item.client_position,
      company: item.company,
      client_image: item.client_image || '',
      content: item.content,
      rating: item.rating,
      is_visible: item.is_visible,
    });
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (v: TestimonialFormValues) =>
      editing ? testimonialsApi.update(editing.id, v) : testimonialsApi.create(v),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-testimonials'] });
      setModalOpen(false);
      toast({ title: editing ? 'Testimonial updated' : 'Testimonial added' });
    },
    onError: (err) =>
      toast({ title: 'Save failed', description: (err as Error).message, variant: 'error' }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => testimonialsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-testimonials'] });
      setDeleteTarget(null);
      toast({ title: 'Testimonial deleted' });
    },
  });

  if (isLoading) return <LoadingSkeleton rows={4} />;
  if (error) return <ErrorState message={(error as Error).message} onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Manage client reviews, ratings, and visibility status.
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Testimonial
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No testimonials yet"
          description="Add client testimonials to build trust on your portfolio."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add Testimonial
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item) => (
            <Card key={item.id} className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < item.rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-300 dark:text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                  <Badge variant={item.is_visible ? 'success' : 'neutral'}>
                    {item.is_visible ? (
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" /> Visible
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <EyeOff className="h-3 w-3" /> Hidden
                      </span>
                    )}
                  </Badge>
                </div>

                <p className="text-sm text-zinc-700 dark:text-zinc-300 italic">
                  &ldquo;{item.content}&rdquo;
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-emerald-500/15 text-emerald-500 font-bold text-xs flex items-center justify-center overflow-hidden">
                    {item.client_image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.client_image} alt={item.client_name} className="h-full w-full object-cover" />
                    ) : (
                      item.client_name[0]
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{item.client_name}</p>
                    <p className="text-xs text-zinc-400">
                      {[item.client_position, item.company].filter(Boolean).join(' • ')}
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
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Testimonial' : 'Add Testimonial'}
      >
        <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Client Name" error={errors.client_name?.message}>
              <Input {...register('client_name')} />
            </Field>
            <Field label="Client Position">
              <Input {...register('client_position')} placeholder="CTO" />
            </Field>
            <Field label="Company">
              <Input {...register('company')} placeholder="TechCorp" />
            </Field>
            <Field label="Rating (1-5)" error={errors.rating?.message}>
              <Input type="number" min={1} max={5} {...register('rating')} />
            </Field>
          </div>
          <Field label="Client Photo">
            <FileUploadField
              value={watch('client_image')}
              onChange={(url) => setValue('client_image', url)}
              folder="testimonials"
            />
          </Field>
          <Field label="Testimonial Content" error={errors.content?.message}>
            <Textarea rows={4} {...register('content')} />
          </Field>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" {...register('is_visible')} className="accent-emerald-500" />
            Visible on public portfolio
          </label>
          <div className="flex justify-end gap-3 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              Save Testimonial
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Testimonial"
        description={`Remove testimonial from "${deleteTarget?.client_name}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
