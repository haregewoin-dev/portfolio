'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, ShieldCheck } from 'lucide-react';
import { z } from 'zod';
import { settingsApi } from '@/lib/api/services';
import { settingsSchema } from '@/lib/validations/admin';
import { useAdminUI } from '@/components/admin/providers/AdminProviders';
import { FileUploadField } from '@/components/admin/ui/FileUploadField';
import {
  Button,
  Card,
  CardHeader,
  ErrorState,
  Field,
  Input,
  LoadingSkeleton,
  Select,
  Textarea,
} from '@/components/admin/ui/primitives';

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsManagementPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const { data: settings, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: settingsApi.get,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema) as never,
    defaultValues: {
      site_title: '',
      site_description: '',
      seo_keywords_input: '',
      og_image_url: '',
      favicon_url: '',
      logo_url: '',
      default_theme: 'dark',
      primary_color: '#10b981',
      maintenance_mode: false,
      analytics_enabled: true,
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        site_title: settings.site_title || '',
        site_description: settings.site_description || '',
        seo_keywords_input: (settings.seo_keywords ?? []).join(', '),
        og_image_url: settings.og_image_url || '',
        favicon_url: settings.favicon_url || '',
        logo_url: settings.logo_url || '',
        default_theme: settings.default_theme || 'dark',
        primary_color: settings.primary_color || '#10b981',
        maintenance_mode: settings.maintenance_mode ?? false,
        analytics_enabled: settings.analytics_enabled ?? true,
      });
    }
  }, [settings, reset]);

  const mutation = useMutation({
    mutationFn: (values: SettingsFormValues) => {
      const { seo_keywords_input, ...rest } = values;
      return settingsApi.update({
        ...rest,
        seo_keywords: (seo_keywords_input || '')
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      toast({ title: 'Settings saved', description: 'Site configuration updated.' });
    },
    onError: (err) =>
      toast({ title: 'Save failed', description: (err as Error).message, variant: 'error' }),
  });

  if (isLoading) return <LoadingSkeleton rows={6} />;
  if (error) return <ErrorState message={(error as Error).message} onRetry={() => refetch()} />;

  return (
    <div className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader
          title="Site, SEO & Theme Settings"
          description="Control global metadata, branding assets, theme defaults, and portfolio status."
          action={<ShieldCheck className="h-5 w-5 text-emerald-500" />}
        />

        <form
          onSubmit={handleSubmit((v) => mutation.mutate(v))}
          className="p-6 pt-2 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Website Title" error={errors.site_title?.message}>
              <Input {...register('site_title')} />
            </Field>
            <Field label="Default Theme">
              <Select {...register('default_theme')}>
                <option value="dark">Dark</option>
                <option value="light">Light</option>
                <option value="system">System</option>
              </Select>
            </Field>
            <Field label="SEO Keywords" hint="Comma-separated">
              <Input {...register('seo_keywords_input')} placeholder="Next.js, NestJS, Full-Stack" />
            </Field>
            <Field label="Primary Accent Color">
              <Input type="color" {...register('primary_color')} className="h-10 p-1" />
            </Field>
          </div>

          <Field label="Website Description" error={errors.site_description?.message}>
            <Textarea rows={3} {...register('site_description')} />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <Field label="Site Logo">
              <FileUploadField
                value={watch('logo_url')}
                onChange={(url) => setValue('logo_url', url)}
                folder="branding"
              />
            </Field>
            <Field label="Favicon">
              <FileUploadField
                value={watch('favicon_url')}
                onChange={(url) => setValue('favicon_url', url)}
                folder="branding"
              />
            </Field>
            <Field label="OpenGraph Image">
              <FileUploadField
                value={watch('og_image_url')}
                onChange={(url) => setValue('og_image_url', url)}
                folder="branding"
              />
            </Field>
          </div>

          <div className="flex flex-wrap gap-6 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                {...register('analytics_enabled')}
                className="accent-emerald-500"
              />
              Enable portfolio view analytics
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                {...register('maintenance_mode')}
                className="accent-amber-500"
              />
              Enable maintenance mode
            </label>
          </div>

          <div className="flex justify-end pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <Button type="submit" loading={mutation.isPending}>
              <Save className="h-4 w-4" /> Save Settings
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
