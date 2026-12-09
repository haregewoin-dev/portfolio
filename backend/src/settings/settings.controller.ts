import { Body, Controller, Delete, Get, Param, Patch, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUrl } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';

export class UpdateSettingsDto {
  @ApiPropertyOptional() @IsOptional() @IsString() site_title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() site_description?: string;
  @ApiPropertyOptional() @IsOptional() @IsArray() @IsString({ each: true }) seo_keywords?: string[];
  @ApiPropertyOptional() @IsOptional() @IsString() og_image_url?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() favicon_url?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() logo_url?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsIn(['light', 'dark', 'system']) default_theme?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() primary_color?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() maintenance_mode?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() analytics_enabled?: boolean;
}

export class CreateSocialLinkDto {
  @ApiProperty() @IsString() platform: string;
  @ApiProperty() @IsString() label: string;
  @ApiPropertyOptional() @IsOptional() @IsString() username?: string;
  @ApiProperty() @IsUrl() url: string;
  @ApiPropertyOptional() @IsOptional() @IsString() icon?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() display_order?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() is_active?: boolean;
}

export class UpdateSocialLinkDto {
  @ApiPropertyOptional() @IsOptional() @IsString() platform?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() label?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() username?: string;
  @ApiPropertyOptional() @IsOptional() @IsUrl() url?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() icon?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() display_order?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() is_active?: boolean;
}

@ApiTags('Settings & Social Links')
@Controller()
export class SettingsController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Get('settings')
  @ApiOperation({ summary: 'Get site settings' })
  async getSettings() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('site_settings')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Put('settings')
  @ApiOperation({ summary: 'Update site settings' })
  async updateSettings(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const client = this.supabase.getAdminClient();
    const { data: existing } = await client
      .from('site_settings')
      .select('id')
      .limit(1)
      .maybeSingle();

    if (existing?.id) {
      const { data, error } = await client
        .from('site_settings')
        .update(dto)
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      await this.supabase.logActivity(user.id, 'update', 'site_settings', data.id, 'Updated site settings');
      return data;
    }

    const { data, error } = await client
      .from('site_settings')
      .insert(dto)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  @Public()
  @Get('social-links')
  @ApiOperation({ summary: 'List social links' })
  async getSocialLinks() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('social_links')
      .select('*')
      .order('display_order', { ascending: true });
    if (error) throw error;
    return data ?? [];
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post('social-links')
  @ApiOperation({ summary: 'Create a social link' })
  async createSocialLink(
    @Body() dto: CreateSocialLinkDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('social_links')
      .insert(dto)
      .select()
      .single();
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'create', 'social_links', data.id, `Added social link ${dto.platform}`);
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch('social-links/:id')
  @ApiOperation({ summary: 'Update a social link' })
  async updateSocialLink(@Param('id') id: string, @Body() dto: UpdateSocialLinkDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('social_links')
      .update(dto)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Delete('social-links/:id')
  @ApiOperation({ summary: 'Delete a social link' })
  async deleteSocialLink(@Param('id') id: string) {
    const { error } = await this.supabase
      .getAdminClient()
      .from('social_links')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return { deleted: true, id };
  }
}
