'use client';

import React, { useRef, useState } from 'react';
import { Upload, Loader2, ExternalLink, X } from 'lucide-react';
import { mediaApi } from '@/lib/api/services';
import { useAdminUI } from '../providers/AdminProviders';
import { Button, Input } from './primitives';

export function FileUploadField({
  value,
  onChange,
  folder = 'general',
  accept = 'image/*',
  placeholder = 'https://...',
  isDocument = false,
}: {
  value?: string | null;
  onChange: (url: string) => void;
  folder?: string;
  accept?: string;
  placeholder?: string;
  isDocument?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useAdminUI();

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await mediaApi.upload(file, folder);
      onChange(uploaded.public_url);
      toast({ title: 'File uploaded', description: file.name });
    } catch (err) {
      toast({
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Unable to upload file',
        variant: 'error',
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Upload</span>
        </Button>
        {value && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onChange('')}
            title="Clear"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {value && !isDocument && (
        <div className="relative h-24 w-36 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Preview" className="h-full w-full object-cover" />
        </div>
      )}

      {value && isDocument && (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-emerald-500 hover:underline"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Preview uploaded document
        </a>
      )}
    </div>
  );
}
