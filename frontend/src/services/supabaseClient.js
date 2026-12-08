import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
let supabaseUrl = '';
if (rawUrl) {
  try {
    supabaseUrl = new URL(rawUrl).origin;
  } catch {
    supabaseUrl = rawUrl.replace(/\/+$/, '');
  }
}
const supabasePublishableKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null;

export function getSupabaseStatus() {
  if (!isSupabaseConfigured) {
    return {
      configured: false,
      label: 'Supabase Not Configured',
      detail: 'Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to frontend/.env.'
    };
  }
  return {
    configured: true,
    label: 'Connected',
    detail: `Project: ${supabaseUrl}`
  };
}
