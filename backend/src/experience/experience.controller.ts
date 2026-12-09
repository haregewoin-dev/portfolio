import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsIn, IsInt, IsOptional, IsString } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';

export class CreateExperienceDto {
  @ApiProperty() @IsString() job_title: string;
  @ApiProperty() @IsString() company_name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() company_logo?: string;
  @ApiProperty({ enum: ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'] })
  @IsIn(['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'])
  employment_type: string;
  @ApiPropertyOptional() @IsOptional() @IsString() location?: string;
  @ApiProperty() @IsString() start_date: string;
  @ApiPropertyOptional() @IsOptional() @IsString() end_date?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() is_current?: boolean;
  @ApiProperty() @IsString() description: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() @IsString({ each: true }) technologies?: string[];
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() display_order?: number;
}

export class UpdateExperienceDto extends PartialType(CreateExperienceDto) {}

@ApiTags('Experience')
@Controller('experience')
export class ExperienceController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List all work experiences' })
  async findAll() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('experiences')
      .select('*')
      .order('is_current', { ascending: false })
      .order('start_date', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post()
  @ApiOperation({ summary: 'Create work experience entry' })
  async create(@Body() dto: CreateExperienceDto, @CurrentUser() user: AuthenticatedUser) {
    const payload = {
      ...dto,
      end_date: dto.is_current ? null : dto.end_date || null,
    };
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('experiences')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'create', 'experiences', data.id, `Added experience at ${data.company_name}`);
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Update work experience entry' })
  async update(@Param('id') id: string, @Body() dto: UpdateExperienceDto) {
    const payload: Record<string, unknown> = { ...dto };
    if (dto.is_current) {
      payload.end_date = null;
    } else if (dto.end_date === '') {
      payload.end_date = null;
    }
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('experiences')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete work experience entry' })
  async remove(@Param('id') id: string) {
    const { error } = await this.supabase.getAdminClient().from('experiences').delete().eq('id', id);
    if (error) throw error;
    return { deleted: true, id };
  }
}
