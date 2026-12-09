'use client';

import React, { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Upload, Search, Copy, Trash2, FileText, Check, Folder } from 'lucide-react';
import { mediaApi } from '@/lib/api/services';
import type { MediaFile } from '@/types/admin';
import { useAdminUI } from '@/components/admin/providers/AdminProviders';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Input,
  LoadingSkeleton,
  Select,
} from '@/components/admin/ui/primitives';

const FOLDERS = ['all', 'general', 'projects', 'avatars', 'blog', 'cv', 'companies', 'branding'];

export default function MediaLibraryPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [folder, setFolder] = useState('all');
  const [uploadFolder, setUploadFolder] = useState('general');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaFile | null>(null);

  const { data: files = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin-media', { folder, search }],
    queryFn: () => mediaApi.list({ folder, search }),
  });

  const uploadMutation = useMutation({
    mutationFn: async (fileList: FileList) => {
      for (const file of Array.from(fileList)) {
        const isImage = file.type.startsWith('image/');
        const isDoc =
          file.type === 'application/pdf' ||
          file.type.includes('word') ||
          file.name.endsWith('.pdf');
        if (!isImage && !isDoc) {
          throw new Error(`Unsupported file type: ${file.name}`);
        }
        if (file.size > 15 * 1024 * 1024) {
          throw new Error(`File "${file.name}" exceeds 15MB limit`);
        }
        await mediaApi.upload(file, uploadFolder);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-media'] });
      toast({ title: 'Upload complete', description: 'Files stored in Supabase Storage.' });
    },
    onError: (err) =>
      toast({
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Unable to upload',
        variant: 'error',
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => mediaApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-media'] });
      setDeleteTarget(null);
      toast({ title: 'File deleted' });
    },
  });

  function copyUrl(file: MediaFile) {
    navigator.clipboard.writeText(file.public_url);
    setCopiedId(file.id);
    toast({ title: 'URL copied to clipboard' });
    setTimeout(() => setCopiedId(null), 2000);
  }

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
                placeholder="Search files..."
                className="pl-9"
              />
            </div>
            <Select value={folder} onChange={(e) => setFolder(e.target.value)} className="w-40">
              {FOLDERS.map((f) => (
                <option key={f} value={f}>
                  {f === 'all' ? 'All Folders' : f}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value)}
              className="w-36"
            >
              {FOLDERS.filter((f) => f !== 'all').map((f) => (
                <option key={f} value={f}>
                  Folder: {f}
                </option>
              ))}
            </Select>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx"
              onChange={(e) => e.target.files && uploadMutation.mutate(e.target.files)}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              loading={uploadMutation.isPending}
            >
              <Upload className="h-4 w-4" /> Upload Files
            </Button>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <LoadingSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
      ) : files.length === 0 ? (
        <EmptyState
          title="Media library is empty"
          description="Upload images or CV documents to Supabase Storage."
          action={
            <Button onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" /> Upload First File
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {files.map((file) => {
            const isImage = file.mime_type.startsWith('image/');
            return (
              <Card key={file.id} className="overflow-hidden flex flex-col">
                <div className="h-40 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-center overflow-hidden">
                  {isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={file.public_url}
                      alt={file.original_name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FileText className="h-12 w-12 text-emerald-500" />
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <p className="text-sm font-medium truncate" title={file.original_name}>
                      {file.original_name}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Badge variant="neutral">
                        <Folder className="h-3 w-3 mr-1" /> {file.folder}
                      </Badge>
                      <span className="text-[11px] text-zinc-400">
                        {(file.size_bytes / 1024).toFixed(1)} KB
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <Button size="sm" variant="outline" onClick={() => copyUrl(file)}>
                      {copiedId === file.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy URL
                        </>
                      )}
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-red-500"
                      onClick={() => setDeleteTarget(file)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete File"
        description={`Permanently delete "${deleteTarget?.original_name}" from Supabase Storage?`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
