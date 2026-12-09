'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  FolderKanban,
  CheckCircle2,
  Cpu,
  Briefcase,
  FileText,
  Mail,
  Eye,
  Plus,
  ArrowUpRight,
  Activity,
  Globe,
  AlertCircle,
} from 'lucide-react';
import { analyticsApi } from '@/lib/api/services';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/components/admin/ui/primitives';

export default function AdminDashboardPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: analyticsApi.getOverview,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/60 animate-pulse" />
          ))}
        </div>
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        message={
          error instanceof Error
            ? error.message
            : 'Unable to load dashboard analytics. Ensure the NestJS backend is running.'
        }
        onRetry={() => refetch()}
      />
    );
  }

  const statCards = [
    { label: 'Total Projects', value: data.stats.totalProjects, icon: FolderKanban, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Published Projects', value: data.stats.publishedProjects, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Total Skills', value: data.stats.totalSkills, icon: Cpu, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Work Experience', value: data.stats.workExperience, icon: Briefcase, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Blog Articles', value: data.stats.blogArticles, icon: FileText, color: 'text-cyan-500', bg: 'bg-cyan-500/10' },
    { label: 'Unread Messages', value: data.stats.unreadMessages, icon: Mail, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { label: 'Portfolio Views', value: data.stats.portfolioViews, icon: Eye, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
  ];

  const maxViews = Math.max(...data.viewsChart.map((d) => d.views), 1);

  return (
    <div className="space-y-6">
      {/* Top Action & Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium">
            <span
              className={`h-2 w-2 rounded-full ${
                data.portfolioStatus.isLive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            <Globe className="h-3.5 w-3.5 text-zinc-400" />
            <span>
              Portfolio Status:{' '}
              <strong className={data.portfolioStatus.isLive ? 'text-emerald-500' : 'text-amber-500'}>
                {data.portfolioStatus.isLive ? 'Live' : 'Maintenance Mode'}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/projects">
            <Button size="sm">
              <Plus className="h-4 w-4" /> New Project
            </Button>
          </Link>
          <Link href="/admin/blog">
            <Button size="sm" variant="outline">
              <Plus className="h-4 w-4" /> New Article
            </Button>
          </Link>
          <Link href="/admin/media">
            <Button size="sm" variant="outline">
              Upload Media
            </Button>
          </Link>
        </div>
      </div>

      {/* 7 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-5 hover:border-emerald-500/30 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {stat.label}
                </span>
                <div className={`h-9 w-9 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mt-3 tracking-tight">
                {stat.value.toLocaleString()}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Interactive Views Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Portfolio Views (Last 14 Days)"
            description="Daily visitor traffic recorded from your public portfolio"
          />
          <div className="px-6 pb-6">
            <div className="h-56 flex items-end gap-2 pt-4">
              {data.viewsChart.map((point) => {
                const heightPct = Math.max(6, Math.round((point.views / maxViews) * 100));
                return (
                  <div key={point.date} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="relative w-full flex items-end justify-center h-44">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full max-w-[32px] rounded-t-lg bg-emerald-500/25 group-hover:bg-emerald-500 transition-all relative"
                        title={`${point.date}: ${point.views} views`}
                      >
                        <span className="opacity-0 group-hover:opacity-100 absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-semibold bg-zinc-900 text-white px-1.5 py-0.5 rounded pointer-events-none">
                          {point.views}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] text-zinc-400 font-mono">{point.date}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent Activity"
            description="Latest admin mutations"
            action={<Activity className="h-4 w-4 text-emerald-500" />}
          />
          <div className="px-6 pb-6 space-y-3">
            {data.recentActivities.length === 0 ? (
              <p className="text-xs text-zinc-400 py-6 text-center">No recent activity logged yet.</p>
            ) : (
              data.recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-start gap-3 text-xs border-b border-zinc-100 dark:border-zinc-800/80 pb-2.5 last:border-0"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-zinc-800 dark:text-zinc-200 font-medium truncate">
                      {act.summary}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {new Date(act.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Recent Projects & Recent Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Recent Projects"
            description="Latest portfolio projects"
            action={
              <Link href="/admin/projects" className="text-xs text-emerald-500 hover:underline flex items-center gap-1">
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="px-6 pb-6 space-y-3">
            {data.recentProjects.length === 0 ? (
              <EmptyState
                title="No projects yet"
                description="Create your first portfolio project to showcase it here."
              />
            ) : (
              data.recentProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200/70 dark:border-zinc-800/80"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{proj.title}</p>
                    <p className="text-[11px] text-zinc-400">{proj.category}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {proj.is_featured && <Badge variant="info">Featured</Badge>}
                    <Badge variant={proj.is_published ? 'success' : 'warning'}>
                      {proj.is_published ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Recent Contact Messages"
            description="Latest inquiries from visitors"
            action={
              <Link href="/admin/messages" className="text-xs text-emerald-500 hover:underline flex items-center gap-1">
                Inbox <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="px-6 pb-6 space-y-3">
            {data.recentMessages.length === 0 ? (
              <EmptyState
                title="Inbox is empty"
                description="Contact messages submitted on your portfolio will appear here."
              />
            ) : (
              data.recentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-200/70 dark:border-zinc-800/80"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{msg.sender_name}</p>
                    <p className="text-xs text-zinc-400 truncate">{msg.subject}</p>
                  </div>
                  <Badge variant={msg.status === 'unread' ? 'warning' : 'neutral'}>
                    {msg.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {!data.portfolioStatus.analyticsEnabled && (
        <div className="flex items-center gap-2 text-xs text-amber-500">
          <AlertCircle className="h-4 w-4" />
          Analytics tracking is currently disabled in Settings.
        </div>
      )}
    </div>
  );
}
