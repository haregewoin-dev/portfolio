import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private adminClient: SupabaseClient | null = null;
  private anonClient: SupabaseClient | null = null;

  constructor(private readonly config: ConfigService) {}

  /**
   * Returns a Supabase client initialized with the service_role key.
   * Never expose this key to the frontend.
   */
  getAdminClient(): SupabaseClient {
    if (this.adminClient) return this.adminClient;
    const url = this.config.get<string>('SUPABASE_URL');
    const key = this.config.get<string>('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) {
      throw new InternalServerErrorException(
        'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend environment.',
      );
    }
    this.adminClient = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    return this.adminClient;
  }

  /**
   * Returns a Supabase client initialized with the anon key for user token verification.
   */
  getAnonClient(): SupabaseClient {
    if (this.anonClient) return this.anonClient;
    const url = this.config.get<string>('SUPABASE_URL');
    const key = this.config.get<string>('SUPABASE_ANON_KEY');
    if (!url || !key) {
      throw new InternalServerErrorException(
        'Missing SUPABASE_URL or SUPABASE_ANON_KEY in backend environment.',
      );
    }
    this.anonClient = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    return this.anonClient;
  }

  async logActivity(
    actorId: string | undefined,
    action: string,
    entityType: string,
    entityId: string | undefined,
    summary: string,
  ): Promise<void> {
    try {
      await this.getAdminClient().from('activity_logs').insert({
        actor_id: actorId ?? null,
        action,
        entity_type: entityType,
        entity_id: entityId ?? null,
        summary,
      });
    } catch {
      // Activity logging should not break primary mutations
    }
  }
}
