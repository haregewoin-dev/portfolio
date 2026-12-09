'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save, RotateCcw, Share2 } from 'lucide-react';
import { z } from 'zod';
import { profileApi } from '@/lib/api/services';
import { profileSchema } from '@/lib/validations/admin';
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
  Textarea,
} from '@/components/admin/ui/primitives';

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfileManagementPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-profile'],
    queryFn: profileApi.get,
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema) as never,
    defaultValues: {
      full_name: '',
      professional_title: '',
      bio: '',
      introduction: '',
      email: '',
      phone: '',
      location: '',
      avatar_url: '',
      cv_url: '',
      is_available: true,
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        full_name: profile.full_name || '',
        professional_title: profile.professional_title || '',
        bio: profile.bio || '',
        introduction: profile.introduction || '',
        email: profile.email || '',
        phone: profile.phone || '',
        location: profile.location || '',
        avatar_url: profile.avatar_url || '',
        cv_url: profile.cv_url || '',
        is_available: profile.is_available ?? true,
      });
    }
  }, [profile, reset]);

  const mutation = useMutation({
    mutationFn: (values: ProfileFormValues) => profileApi.update(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-profile'] });
      toast({ title: 'Profile saved', description: 'Your portfolio profile has been updated.' });
    },
    onError: (err) => {
      toast({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Unable to save profile',
        variant: 'error',
      });
    },
  });

  if (isLoading) return <LoadingSkeleton rows={6} />;
  if (error) return <ErrorState message={(error as Error).message} onRetry={() => refetch()} />;

  const avatarUrl = watch('avatar_url');
  const cvUrl = watch('cv_url');

  return (
    <div className="space-y-6 max-w-4xl">
      <Card>
        <CardHeader
          title="Personal & Professional Profile"
          description="Manage your public identity, biography, contact details, avatar, and CV/resume."
          action={
            <Link href="/admin/social-links">
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4" /> Manage Social Links
              </Button>
            </Link>
          }
        />

        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          className="p-6 pt-2 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Field label="Full Name" error={errors.full_name?.message}>
              <Input {...register('full_name')} placeholder="Haregewoin Worku" />
            </Field>
            <Field label="Professional Title" error={errors.professional_title?.message}>
              <Input {...register('professional_title')} placeholder="Full-Stack Developer" />
            </Field>
            <Field label="Email Address" error={errors.email?.message}>
              <Input type="email" {...register('email')} placeholder="hello@example.com" />
            </Field>
            <Field label="Phone Number" error={errors.phone?.message}>
              <Input {...register('phone')} placeholder="+251 ..." />
            </Field>
            <Field label="Location" error={errors.location?.message}>
              <Input {...register('location')} placeholder="Addis Ababa, Ethiopia" />
            </Field>
            <Field label="Availability Status">
              <label className="flex items-center gap-2.5 h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-800 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('is_available')}
                  className="h-4 w-4 accent-emerald-500"
                />
                <span className="text-sm">Open to opportunities</span>
              </label>
            </Field>
          </div>

          <Field label="Professional Introduction" error={errors.introduction?.message}>
            <Textarea
              rows={2}
              {...register('introduction')}
              placeholder="Short hero tagline or elevator pitch..."
            />
          </Field>

          <Field label="Biography" error={errors.bio?.message}>
            <Textarea
              rows={5}
              {...register('bio')}
              placeholder="Detailed biography about your engineering background and focus..."
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <Field label="Profile Image">
              <FileUploadField
                value={avatarUrl}
                onChange={(url) => setValue('avatar_url', url, { shouldDirty: true })}
                folder="avatars"
                accept="image/*"
                placeholder="Avatar image URL"
              />
            </Field>

            <Field label="CV / Resume (PDF, DOC, DOCX)">
              <FileUploadField
                value={cvUrl}
                onChange={(url) => setValue('cv_url', url, { shouldDirty: true })}
                folder="cv"
                accept=".pdf,.doc,.docx,application/pdf"
                placeholder="CV document URL"
                isDocument
              />
            </Field>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <Button
              type="button"
              variant="outline"
              onClick={() => reset()}
              disabled={!isDirty || mutation.isPending}
            >
              <RotateCcw className="h-4 w-4" /> Cancel
            </Button>
            <Button type="submit" loading={mutation.isPending}>
              <Save className="h-4 w-4" /> Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
