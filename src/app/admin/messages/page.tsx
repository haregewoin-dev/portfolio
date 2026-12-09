'use client';

import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, MailOpen, Mail, Trash2, Star, Paperclip } from 'lucide-react';
import { contactApi } from '@/lib/api/services';
import type { ContactMessage } from '@/types/admin';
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

export default function ContactMessagesPage() {
  const { toast } = useAdminUI();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-messages', { search, status }],
    queryFn: () => contactApi.list({ search, status }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<ContactMessage> }) =>
      contactApi.update(id, patch),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      if (selected?.id === updated.id) setSelected(updated);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => contactApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-overview'] });
      if (selected?.id === deleteTarget?.id) setSelected(null);
      setDeleteTarget(null);
      toast({ title: 'Message deleted' });
    },
  });

  function selectMessage(msg: ContactMessage) {
    setSelected(msg);
    if (msg.status === 'unread') {
      updateMutation.mutate({ id: msg.id, patch: { status: 'read' } });
    }
  }

  const messages = data?.items ?? [];

  return (
    <div className="space-y-5">
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sender, email, subject, or message..."
              className="pl-9"
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
            <option value="all">All Messages</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
            <option value="archived">Archived</option>
          </Select>
        </div>
      </Card>

      {isLoading ? (
        <LoadingSkeleton rows={5} />
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={() => refetch()} />
      ) : messages.length === 0 ? (
        <EmptyState
          title="No messages found"
          description="Your inbox is clear."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Message List */}
          <Card className="lg:col-span-5 divide-y divide-zinc-200 dark:divide-zinc-800 max-h-[650px] overflow-y-auto">
            {messages.map((msg) => {
              const active = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  onClick={() => selectMessage(msg)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-500/10'
                      : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold truncate">{msg.sender_name}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {msg.is_starred && (
                        <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                      )}
                      <Badge variant={msg.status === 'unread' ? 'warning' : 'neutral'}>
                        {msg.status}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mt-1 truncate">
                    {msg.subject}
                  </p>
                  <p className="text-xs text-zinc-400 truncate mt-0.5">{msg.message}</p>
                  <p className="text-[10px] text-zinc-400 mt-2">
                    {new Date(msg.created_at).toLocaleString()}
                  </p>
                </button>
              );
            })}
          </Card>

          {/* Message Detail */}
          <Card className="lg:col-span-7 p-6 min-h-[400px] flex flex-col justify-between">
            {!selected ? (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 text-sm">
                <Mail className="h-10 w-10 mb-2 opacity-40" />
                Select a message to read its details
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                  <div>
                    <h3 className="text-lg font-semibold">{selected.subject}</h3>
                    <p className="text-xs text-zinc-500 mt-1">
                      From <strong className="text-zinc-800 dark:text-zinc-200">{selected.sender_name}</strong> ({selected.email})
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Received {new Date(selected.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() =>
                        updateMutation.mutate({
                          id: selected.id,
                          patch: { is_starred: !selected.is_starred },
                        })
                      }
                      title="Star"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          selected.is_starred ? 'text-amber-400 fill-amber-400' : ''
                        }`}
                      />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateMutation.mutate({
                          id: selected.id,
                          patch: {
                            status: selected.status === 'unread' ? 'read' : 'unread',
                          },
                        })
                      }
                    >
                      {selected.status === 'unread' ? (
                        <>
                          <MailOpen className="h-4 w-4" /> Mark Read
                        </>
                      ) : (
                        <>
                          <Mail className="h-4 w-4" /> Mark Unread
                        </>
                      )}
                    </Button>
                    <Button
                      size="icon"
                      variant="danger"
                      onClick={() => setDeleteTarget(selected)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="text-sm text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed">
                  {selected.message}
                </div>

                {selected.attachment_url && (
                  <a
                    href={selected.attachment_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-xs text-emerald-500 hover:underline pt-2"
                  >
                    <Paperclip className="h-4 w-4" /> View Attachment
                  </a>
                )}
              </div>
            )}
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Delete Message"
        description={`Delete message from "${deleteTarget?.sender_name}"?`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
