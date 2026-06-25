import { createClient } from 'npm:@supabase/supabase-js@2';

export function serviceClient() {
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!url || !key) {
    throw new Error('Missing Supabase service configuration');
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function getRequestUser(req: Request) {
  const authHeader = req.headers.get('Authorization') ?? '';
  const jwt = authHeader.replace(/^Bearer\s+/i, '');

  if (!jwt) {
    return null;
  }

  const client = serviceClient();
  const { data, error } = await client.auth.getUser(jwt);
  if (error || !data.user) {
    return null;
  }

  await client.from('profiles').upsert({ id: data.user.id }, { onConflict: 'id' });
  return data.user;
}
