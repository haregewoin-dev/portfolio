'use client';

import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Cpu } from 'lucide-react';
import { z } from 'zod';
import { skillsApi } from '@/lib/api/services';
import { skillSchema } from '@/lib/validations/admin';
import type { Skill, SkillCategory } from '@/types/admin';
import { useAdminUI } from '@/components/admin/providers/AdminProviders';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  LoadingSkeleton,
  Select,
} from '@/components/admin/ui/primitives';

type SkillFormValues = z.infer<typeof skillSchema>;

const CATEGORIES: SkillCategory[] = [
  'Frontend',
  'Backend',
  'Database',
  'DevOps',
  'Security',
  'Tools and Technologies',
];

export default function SkillsManagementPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Skill | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);

  const { data: skills = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-skills'],
    queryFn: skillsApi.list,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SkillFormValues>({
    resolver: zodResolver(skillSchema) as never,
    defaultValues: {
      name: '',
      category: 'Frontend',
      proficiency: 85,
      icon: 'code',
      display_order: 0,
    },
  });

  const grouped = useMemo(() => {
    const map = new Map<string, Skill[]>();
    for (const cat of CATEGORIES) map.set(cat, []);
    for (const s of skills) {
      const list = map.get(s.category) ?? [];
      list.push(s);
      map.set(s.category, list);
    }
    return Array.from(map.entries());
  }, [skills]);

  function openCreate() {
    setEditing(null);
    reset({ name: '', category: 'Frontend', proficiency: 85, icon: 'code', display_order: 0 });
    setModalOpen(true);
  }

  function openEdit(skill: Skill) {
    setEditing(skill);
    reset({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
      icon: skill.icon || 'code',
      display_order: skill.display_order,
    });
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: (values: SkillFormValues) =>
      editing ? skillsApi.update(editing.id, values) : skillsApi.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setModalOpen(false);
      toast({ title: editing ? 'Skill updated' : 'Skill added' });
    },
    onError: (err) =>
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unable to save skill',
        variant: 'error',
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => skillsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-skills'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      setDeleteTarget(null);
      toast({ title: 'Skill deleted' });
    },
  });

  if (isLoading) return <LoadingSkeleton rows={5} />;
  if (error) return <ErrorState message={(error as Error).message} onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Organize technical skills by category with proficiency levels and display order.
        </p>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Skill
        </Button>
      </div>

      {skills.length === 0 ? (
        <EmptyState
          title="No skills added yet"
          description="Add your frontend, backend, database, and DevOps skills."
          action={
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4" /> Add First Skill
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {grouped.map(([category, items]) => (
            <Card key={category}>
              <CardHeader
                title={category}
                description={`${items.length} skill${items.length === 1 ? '' : 's'}`}
                action={<Cpu className="h-4 w-4 text-emerald-500" />}
              />
              <div className="px-6 pb-6 space-y-3">
                {items.length === 0 ? (
                  <p className="text-xs text-zinc-400 py-3">No skills in this category.</p>
                ) : (
                  items.map((skill) => (
                    <div
                      key={skill.id}
                      className="p-3 rounded-xl border border-zinc-200/70 dark:border-zinc-800/80 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{skill.name}</span>
                          <Badge variant="neutral">#{skill.display_order}</Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-mono text-emerald-500 mr-2">
                            {skill.proficiency}%
                          </span>
                          <Button size="icon" variant="ghost" onClick={() => openEdit(skill)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-red-500"
                            onClick={() => setDeleteTarget(skill)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${skill.proficiency}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Skill' : 'Add Skill'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit((v) => saveMutation.mutate(v))} className="space-y-4">
          <Field label="Skill Name" error={errors.name?.message}>
            <Input {...register('name')} placeholder="TypeScript" />
          </Field>
          <Field label="Category" error={errors.category?.message}>
            <Select {...register('category')}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Proficiency (0-100)" error={errors.proficiency?.message}>
              <Input type="number" min={0} max={100} {...register('proficiency')} />
            </Field>
            <Field label="Display Order" error={errors.display_order?.message}>
              <Input type="number" min={0} {...register('display_order')} />
            </Field>
          </div>
          <Field label="Icon Identifier" hint="e.g. code, database, server, shield">
            <Input {...register('icon')} placeholder="code" />
          </Field>
          <div className="flex justify-end gap-3 pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saveMutation.isPending}>
              {editing ? 'Update Skill' : 'Create Skill'}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Skill"
        description={`Delete "${deleteTarget?.name}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
