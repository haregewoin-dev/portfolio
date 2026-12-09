import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsOptional, IsString } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';

export class UpsertProfileDto {
  @ApiPropertyOptional() @IsOptional() @IsString() full_name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() professional_title?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() bio?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() introduction?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() avatar_url?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsString() cv_url?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsEmail() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() is_available?: boolean;
}

@ApiTags('Profile')
@Controller('profile')
export class ProfileController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get public portfolio profile' })
  async getProfile() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('profiles')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data ?? null;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Put()
  @ApiOperation({ summary: 'Update or create portfolio profile' })
  async upsertProfile(
    @Body() dto: UpsertProfileDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const client = this.supabase.getAdminClient();
    const { data: existing } = await client
      .from('profiles')
      .select('id')
      .limit(1)
      .maybeSingle();

    if (existing?.id) {
      const { data, error } = await client
        .from('profiles')
        .update({ ...dto, user_id: user.id })
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      await this.supabase.logActivity(user.id, 'update', 'profile', data.id, 'Updated portfolio profile');
      return data;
    }

    const { data, error } = await client
      .from('profiles')
      .insert({ ...dto, user_id: user.id, role: 'admin' })
      .select()
      .single();
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'create', 'profile', data.id, 'Created portfolio profile');
    return data;
  }
}
