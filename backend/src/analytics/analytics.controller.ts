import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';

class TrackViewDto {
  @IsOptional() @IsString() path?: string;
  @IsOptional() @IsString() referrer?: string;
}

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Post('views')
  @ApiOperation({ summary: 'Record a public portfolio page view' })
  async trackView(@Body() dto: TrackViewDto) {
    const { error } = await this.supabase.getAdminClient().from('portfolio_views').insert({
      path: dto.path || '/',
      referrer: dto.referrer || '',
    });
    if (error) throw error;
    return { tracked: true };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Get('overview')
  @ApiOperation({ summary: 'Get dashboard statistics, recent items, and chart series' })
  async getOverview() {
    const db = this.supabase.getAdminClient();

    const [
      projectsRes,
      publishedProjectsRes,
      skillsRes,
      experienceRes,
      blogRes,
      unreadMessagesRes,
      viewsRes,
      recentProjectsRes,
      recentMessagesRes,
      recentActivitiesRes,
      settingsRes,
      viewsSeriesRes,
    ] = await Promise.all([
      db.from('projects').select('id', { count: 'exact', head: true }),
      db.from('projects').select('id', { count: 'exact', head: true }).eq('is_published', true),
      db.from('skills').select('id', { count: 'exact', head: true }),
      db.from('experiences').select('id', { count: 'exact', head: true }),
      db.from('blog_posts').select('id', { count: 'exact', head: true }),
      db.from('contact_messages').select('id', { count: 'exact', head: true }).eq('status', 'unread'),
      db.from('portfolio_views').select('id', { count: 'exact', head: true }),
      db.from('projects').select('id, title, category, status, is_published, is_featured, created_at, image_url').order('created_at', { ascending: false }).limit(5),
      db.from('contact_messages').select('id, sender_name, email, subject, status, created_at').order('created_at', { ascending: false }).limit(5),
      db.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(8),
      db.from('site_settings').select('maintenance_mode, analytics_enabled').limit(1).maybeSingle(),
      db.from('portfolio_views').select('viewed_at').gte('viewed_at', new Date(Date.now() - 14 * 86400000).toISOString()),
    ]);

    // Aggregate last 14 days of views
    const dayCounts = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      dayCounts.set(d, 0);
    }
    for (const row of viewsSeriesRes.data ?? []) {
      const day = String(row.viewed_at).slice(0, 10);
      if (dayCounts.has(day)) {
        dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);
      }
    }

    const viewsChart = Array.from(dayCounts.entries()).map(([date, views]) => ({
      date: date.slice(5),
      views,
    }));

    return {
      stats: {
        totalProjects: projectsRes.count ?? 0,
        publishedProjects: publishedProjectsRes.count ?? 0,
        totalSkills: skillsRes.count ?? 0,
        workExperience: experienceRes.count ?? 0,
        blogArticles: blogRes.count ?? 0,
        unreadMessages: unreadMessagesRes.count ?? 0,
        portfolioViews: viewsRes.count ?? 0,
      },
      portfolioStatus: {
        isLive: !(settingsRes.data?.maintenance_mode ?? false),
        analyticsEnabled: settingsRes.data?.analytics_enabled ?? true,
      },
      viewsChart,
      recentProjects: recentProjectsRes.data ?? [],
      recentMessages: recentMessagesRes.data ?? [],
      recentActivities: recentActivitiesRes.data ?? [],
    };
  }
}
