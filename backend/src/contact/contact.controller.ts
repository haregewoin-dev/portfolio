import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsIn, IsOptional, IsString } from 'class-validator';
import { Public, Roles } from '../common/decorators/roles.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { SupabaseService } from '../supabase/supabase.service';

export class CreateContactMessageDto {
  @ApiProperty() @IsString() sender_name: string;
  @ApiProperty() @IsEmail() email: string;
  @ApiPropertyOptional() @IsOptional() @IsString() subject?: string;
  @ApiProperty() @IsString() message: string;
  @ApiPropertyOptional() @IsOptional() @IsString() attachment_url?: string;
}

export class UpdateContactMessageDto {
  @ApiPropertyOptional({ enum: ['unread', 'read', 'archived'] })
  @IsOptional()
  @IsIn(['unread', 'read', 'archived'])
  status?: string;

  @ApiPropertyOptional() @IsOptional() @IsBoolean() is_starred?: boolean;
}

export class QueryContactDto extends PaginationQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString() status?: string;
}

@ApiTags('Contact Messages')
@Controller('contact')
export class ContactController {
  constructor(private readonly supabase: SupabaseService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Submit a public contact message' })
  async submit(@Body() dto: CreateContactMessageDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('contact_messages')
      .insert({
        sender_name: dto.sender_name,
        email: dto.email,
        subject: dto.subject || 'No Subject',
        message: dto.message,
        attachment_url: dto.attachment_url ?? null,
        status: 'unread',
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Get()
  @ApiOperation({ summary: 'List contact messages with search and status filter' })
  async findAll(@Query() query: QueryContactDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let req = this.supabase
      .getAdminClient()
      .from('contact_messages')
      .select('*', { count: 'exact' });

    if (query.search) {
      req = req.or(
        `sender_name.ilike.%${query.search}%,email.ilike.%${query.search}%,subject.ilike.%${query.search}%,message.ilike.%${query.search}%`,
      );
    }
    if (query.status && query.status !== 'all') {
      req = req.eq('status', query.status);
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
    };
  }

  @ApiBearerAuth()
  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: 'Update message status (read/unread/archived) or star' })
  async update(@Param('id') id: string, @Body() dto: UpdateContactMessageDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('contact_messages')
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
  @ApiOperation({ summary: 'Delete contact message' })
  async remove(@Param('id') id: string) {
    const { error } = await this.supabase.getAdminClient().from('contact_messages').delete().eq('id', id);
    if (error) throw error;
    return { deleted: true, id };
  }
}
