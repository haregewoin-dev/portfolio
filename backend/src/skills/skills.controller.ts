import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';

export class CreateSkillDto {
  @ApiProperty() @IsString() name: string;
  @ApiProperty({ enum: ['Frontend', 'Backend', 'Database', 'DevOps', 'Security', 'Tools and Technologies'] })
  @IsIn(['Frontend', 'Backend', 'Database', 'DevOps', 'Security', 'Tools and Technologies'])
  category: string;
  @ApiPropertyOptional({ default: 80 }) @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(100) proficiency?: number;
  @ApiPropertyOptional() @IsOptional() @IsString() icon?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() display_order?: number;
}

export class UpdateSkillDto extends PartialType(CreateSkillDto) {}

@ApiTags('Skills')
@Controller('skills')
export class SkillsController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List all skills ordered by category and display_order' })
  async findAll() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('skills')
      .select('*')
      .order('display_order', { ascending: true })
      .order('name', { ascending: true });
    if (error) throw error;
    return data ?? [];
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post()
  @ApiOperation({ summary: 'Create a skill' })
  async create(@Body() dto: CreateSkillDto, @CurrentUser() user: AuthenticatedUser) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('skills')
      .insert(dto)
      .select()
      .single();
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'create', 'skills', data.id, `Added skill "${data.name}"`);
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Update a skill' })
  async update(@Param('id') id: string, @Body() dto: UpdateSkillDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('skills')
      .update(dto)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a skill' })
  async remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const { error } = await this.supabase.getAdminClient().from('skills').delete().eq('id', id);
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'delete', 'skills', id, `Deleted skill ${id}`);
    return { deleted: true, id };
  }
}
