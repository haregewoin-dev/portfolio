import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';
import { Roles } from '../common/decorators/roles.decorator';
import { SupabaseService } from '../supabase/supabase.service';

class UpdateUserRoleDto {
  @IsString()
  @IsIn(['admin', 'editor', 'viewer'])
  role: string;
}

@ApiTags('Users')
@ApiBearerAuth()
@Roles('admin')
@Controller('users')
export class UsersController {
  constructor(private readonly supabase: SupabaseService) {}

  @Get()
  @ApiOperation({ summary: 'List admin/portal user profiles' })
  async findAll() {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('profiles')
      .select('id, user_id, full_name, email, role, avatar_url, created_at')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  @Patch(':id/role')
  @ApiOperation({ summary: 'Update a user role' })
  async updateRole(@Param('id') id: string, @Body() dto: UpdateUserRoleDto) {
    const { data, error } = await this.supabase
      .getAdminClient()
      .from('profiles')
      .update({ role: dto.role })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}
