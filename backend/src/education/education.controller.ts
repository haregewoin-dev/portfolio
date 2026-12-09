import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';

export class CreateEducationDto {
  @ApiProperty() @IsString() institution_name: string;
  @ApiProperty() @IsString() degree: string;
  @ApiProperty() @IsString() field_of_study: string;
  @ApiProperty() @Type(() => Number) @IsInt() start_year: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() graduation_year?: number | null;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() certificate_url?: string;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() display_order?: number;
}

export class UpdateEducationDto extends PartialType(CreateEducationDto) {}

@ApiTags('Education')
@Controller('education')
export class EducationController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List education entries' })
  async findAll() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('education')
      .select('*')
      .order('start_year', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post()
  @ApiOperation({ summary: 'Create education entry' })
  async create(@Body() dto: CreateEducationDto, @CurrentUser() user: AuthenticatedUser) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('education')
      .insert(dto)
      .select()
      .single();
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'create', 'education', data.id, `Added education at ${data.institution_name}`);
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Update education entry' })
  async update(@Param('id') id: string, @Body() dto: UpdateEducationDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('education')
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
  @ApiOperation({ summary: 'Delete education entry' })
  async remove(@Param('id') id: string) {
    const { error } = await this.supabase.getAdminClient().from('education').delete().eq('id', id);
    if (error) throw error;
    return { deleted: true, id };
  }
}
