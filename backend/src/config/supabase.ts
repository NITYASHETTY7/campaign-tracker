import { createClient } from '@supabase/supabase-js';
import { env } from './env';

/**
 * Server-side Supabase client using the secret/service_role key.
 * Never expose this key to the browser.
 */
export const supabase = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_SECRET_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);
