import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';
import {
  CreateProjectDto,
  QueryProjectsDto,
  UpdateProjectDto,
} from './dto/project.dto';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

@ApiTags('Projects')
@Controller('projects')
export class ProjectsController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List projects with search, filtering, sorting, and pagination' })
  async findAll(@Query() query: QueryProjectsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const allowedSort = ['created_at', 'title', 'completion_date', 'display_order'];
    const sortBy = allowedSort.includes(query.sortBy ?? '') ? query.sortBy! : 'created_at';
    const ascending = query.sortOrder === 'asc';

    let req = this.supabase
      .getAdminClient()
      .from('projects')
      .select('*, project_images(*)', { count: 'exact' });

    if (query.search) {
      req = req.or(`title.ilike.%${query.search}%,description.ilike.%${query.search}%`);
    }
    if (query.category && query.category !== 'all') {
      req = req.eq('category', query.category);
    }
    if (query.status && query.status !== 'all') {
      req = req.eq('status', query.status);
    }
    if (query.published === 'true') req = req.eq('is_published', true);
    if (query.published === 'false') req = req.eq('is_published', false);
    if (query.featured === 'true') req = req.eq('is_featured', true);

    const { data, count, error } = await req
      .order(sortBy, { ascending })
      .range(from, to);

    if (error) throw error;

    return {
      items: data ?? [],
      total: count ?? 0,
      page,
      limit,
      totalPages: Math.ceil((count ?? 0) / limit),
    };
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get a single project by ID' })
  async findOne(@Param('id') id: string) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('projects')
      .select('*, project_images(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new NotFoundException('Project not found');
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post()
  @ApiOperation({ summary: 'Create a new project' })
  async create(
    @Body() dto: CreateProjectDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const { images, ...projectFields } = dto;
    const slug = projectFields.slug?.trim() || `${slugify(projectFields.title)}-${Date.now().toString(36)}`;

    const { data: project, error } = await this.supabase
      .getAdminClient()
      .from('projects')
      .insert({
        ...projectFields,
        slug,
        completion_date: projectFields.completion_date || null,
      })
      .select()
      .single();
    if (error) throw error;

    if (images && images.length > 0) {
      await this.supabase.getAdminClient().from('project_images').insert(
        images.map((img, idx) => ({
          project_id: project.id,
          image_url: img.image_url,
          caption: img.caption ?? '',
          display_order: img.display_order ?? idx,
        })),
      );
    }

    await this.supabase.logActivity(user.id, 'create', 'projects', project.id, `Created project "${project.title}"`);
    return this.findOne(project.id);
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Update an existing project' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const { images, ...projectFields } = dto;
    const updatePayload: Record<string, unknown> = { ...projectFields };
    if (projectFields.completion_date === '') {
      updatePayload.completion_date = null;
    }

    const { data: project, error } = await this.supabase
      .getAdminClient()
      .from('projects')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;

    if (images !== undefined) {
      await this.supabase.getAdminClient().from('project_images').delete().eq('project_id', id);
      if (images.length > 0) {
        await this.supabase.getAdminClient().from('project_images').insert(
          images.map((img, idx) => ({
            project_id: id,
            image_url: img.image_url,
            caption: img.caption ?? '',
            display_order: img.display_order ?? idx,
          })),
        );
      }
    }

    await this.supabase.logActivity(user.id, 'update', 'projects', id, `Updated project "${project.title}"`);
    return this.findOne(id);
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a project' })
  async remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const { error } = await this.supabase.getAdminClient().from('projects').delete().eq('id', id);
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'delete', 'projects', id, `Deleted project ${id}`);
    return { deleted: true, id };
  }
}
