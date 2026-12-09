import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsOptional, IsString } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { SupabaseService } from '../supabase/supabase.service';

export class CreateBlogCategoryDto {
  @ApiProperty() @IsString() name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
}

export class CreateBlogPostDto {
  @ApiProperty() @IsString() title: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() excerpt?: string;
  @ApiProperty() @IsString() content: string;
  @ApiPropertyOptional() @IsOptional() @IsString() cover_image?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() category_id?: string | null;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() seo_title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() seo_description?: string;
  @ApiPropertyOptional({ enum: ['draft', 'published'] }) @IsOptional() @IsIn(['draft', 'published']) status?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() published_at?: string | null;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() reading_time_minutes?: number;
}

export class UpdateBlogPostDto extends PartialType(CreateBlogPostDto) {}

export class QueryBlogDto extends PaginationQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString() status?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() category_id?: string;
}

function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

@ApiTags('Blog')
@Controller('blog')
export class BlogController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Get('categories')
  @ApiOperation({ summary: 'List blog categories' })
  async getCategories() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('blog_categories')
      .select('*')
      .order('name', { ascending: true });
    if (error) throw error;
    return data ?? [];
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post('categories')
  @ApiOperation({ summary: 'Create blog category' })
  async createCategory(@Body() dto: CreateBlogCategoryDto) {
    const slug = dto.slug?.trim() || slugify(dto.name);
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('blog_categories')
      .insert({ ...dto, slug })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Delete('categories/:id')
  @ApiOperation({ summary: 'Delete blog category' })
  async deleteCategory(@Param('id') id: string) {
    const { error } = await this.supabase.getAdminClient().from('blog_categories').delete().eq('id', id);
    if (error) throw error;
    return { deleted: true, id };
  }

  @Public()
  @Get('posts')
  @ApiOperation({ summary: 'List blog posts with search, status, and category filters' })
  async getPosts(@Query() query: QueryBlogDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let req = this.supabase
      .getAdminClient()
      .from('blog_posts')
      .select('*, blog_categories(id, name, slug)', { count: 'exact' });

    if (query.search) {
      req = req.or(`title.ilike.%${query.search}%,excerpt.ilike.%${query.search}%`);
    }
    if (query.status && query.status !== 'all') {
      req = req.eq('status', query.status);
    }
    if (query.category_id && query.category_id !== 'all') {
      req = req.eq('category_id', query.category_id);
    }

    const { data, count, error } = await req
      .order('created_at', { ascending: false })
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

  @ApiBearerAuth()
  @Roles('admin')
  @Post('posts')
  @ApiOperation({ summary: 'Create blog article' })
  async createPost(@Body() dto: CreateBlogPostDto, @CurrentUser() user: AuthenticatedUser) {
    const slug = dto.slug?.trim() || `${slugify(dto.title)}-${Date.now().toString(36)}`;
    const publishedAt =
      dto.status === 'published'
        ? dto.published_at || new Date().toISOString()
        : dto.published_at || null;

    const { data, error } = await this.supabase
      .getAdminClient()
      .from('blog_posts')
      .insert({
        ...dto,
        slug,
        category_id: dto.category_id || null,
        published_at: publishedAt,
      })
      .select('*, blog_categories(id, name, slug)')
      .single();
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'create', 'blog_posts', data.id, `Created article "${data.title}"`);
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch('posts/:id')
  @ApiOperation({ summary: 'Update blog article' })
  async updatePost(@Param('id') id: string, @Body() dto: UpdateBlogPostDto, @CurrentUser() user: AuthenticatedUser) {
    const payload: Record<string, unknown> = { ...dto };
    if (dto.category_id === '') payload.category_id = null;
    if (dto.status === 'published' && !dto.published_at) {
      payload.published_at = new Date().toISOString();
    }

    const { data, error } = await this.supabase
      .getAdminClient()
      .from('blog_posts')
      .update(payload)
      .eq('id', id)
      .select('*, blog_categories(id, name, slug)')
      .single();
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'update', 'blog_posts', id, `Updated article "${data.title}"`);
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Delete('posts/:id')
  @ApiOperation({ summary: 'Delete blog article' })
  async deletePost(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const { error } = await this.supabase.getAdminClient().from('blog_posts').delete().eq('id', id);
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'delete', 'blog_posts', id, `Deleted article ${id}`);
    return { deleted: true, id };
  }
}
