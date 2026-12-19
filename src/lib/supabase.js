import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://uunsupwhrkrwkihotuba.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_lCQI3Ryx1Dg3aiV9vznXfQ_R6Ax08-n';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'fresh-sound-marketplace-auth'
  }
});
