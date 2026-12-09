import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/roles.decorator';
import { SupabaseService } from '../../supabase/supabase.service';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly supabase: SupabaseService,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const authHeader: string | undefined = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Bearer token is empty');
    }

    const { data, error } = await this.supabase.getAnonClient().auth.getUser(token);
    if (error || !data?.user) {
      throw new UnauthorizedException('Invalid or expired authentication token');
    }

    const user = data.user;
    let role = (user.app_metadata?.role as string) || '';

    if (!role) {
      const { data: profile } = await this.supabase
        .getAdminClient()
        .from('profiles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();

      if (profile?.role) {
        role = profile.role;
      }
    }

    if (!role) {
      const adminEmails = (this.config.get<string>('ADMIN_EMAILS') || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
      if (user.email && adminEmails.includes(user.email.toLowerCase())) {
        role = 'admin';
      } else {
        role = 'viewer';
      }
    }

    request.user = {
      id: user.id,
      email: user.email,
      role,
    };

    return true;
  }
}
