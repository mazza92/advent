import { createClient } from '@supabase/supabase-js';
import config from '../data/config.json';

// Clé "publishable" : elle est faite pour être publique. La sécurité repose sur les
// règles d'accès (RLS) de la base : une surprise n'est lisible qu'à partir de son jour.
export const supabase = createClient(config.supabaseUrl, config.supabaseKey, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'winter-wonderland-auth' },
});

export const BUCKET = config.storageBucket || 'advent';
export const SUPABASE_URL = config.supabaseUrl;
export const SUPABASE_KEY = config.supabaseKey;
