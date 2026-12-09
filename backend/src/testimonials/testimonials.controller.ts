import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';

export class CreateTestimonialDto {
  @ApiProperty() @IsString() client_name: string;
  @ApiPropertyOptional() @IsOptional() @IsString() client_position?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() company?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() client_image?: string;
  @ApiProperty() @IsString() content: string;
  @ApiPropertyOptional({ default: 5 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(5) rating?: number;
  @ApiPropertyOptional({ default: true }) @IsOptional() @IsBoolean() is_visible?: boolean;
}

export class UpdateTestimonialDto extends PartialType(CreateTestimonialDto) {}

@ApiTags('Testimonials')
@Controller('testimonials')
export class TestimonialsController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List testimonials' })
  async findAll() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('testimonials')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Post()
  @ApiOperation({ summary: 'Create testimonial' })
  async create(@Body() dto: CreateTestimonialDto, @CurrentUser() user: AuthenticatedUser) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('testimonials')
      .insert(dto)
      .select()
      .single();
    if (error) throw error;
    await this.supabase.logActivity(user.id, 'create', 'testimonials', data.id, `Added testimonial from ${data.client_name}`);
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Update testimonial' })
  async update(@Param('id') id: string, @Body() dto: UpdateTestimonialDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('testimonials')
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
  @ApiOperation({ summary: 'Delete testimonial' })
  async remove(@Param('id') id: string) {
    const { error } = await this.supabase.getAdminClient().from('testimonials').delete().eq('id', id);
    if (error) throw error;
    return { deleted: true, id };
  }
}
