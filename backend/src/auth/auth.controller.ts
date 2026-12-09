import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { SupabaseService } from '../supabase/supabase.service';

@ApiTags('Auth')
@ApiBearerAuth()
@Controller('auth')
export class AuthController {
  constructor(private readonly supabase: SupabaseService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get authenticated admin user and profile' })
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    const { data: profile } = await this.supabase
      .getAdminClient()
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    return {
      user,
      profile: profile ?? null,
    };
  }
}
