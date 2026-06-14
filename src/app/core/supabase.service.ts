import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly client: SupabaseClient;

  constructor() {
    this.client = createClient(environment.supabaseUrl, environment.supabaseAnonKey ?? environment.supabasePublishKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }

  async ensureAnonymousSession(): Promise<string | null> {
    const current = await this.client.auth.getUser();
    if (current.data.user) {
      return current.data.user.id;
    }

    const created = await this.client.auth.signInAnonymously();
    return created.data.user?.id ?? null;
  }
}
