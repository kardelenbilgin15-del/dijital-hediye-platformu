import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { jsonYanit } from '../_shared/guvenlik.ts';
import { siteYayinlaIstegiIsle } from './isleyici.ts';

Deno.serve(async (istek) => {
  if (istek.method === 'OPTIONS' || istek.method !== 'POST') {
    return await siteYayinlaIstegiIsle(istek, {
      supabase: null as unknown as Parameters<typeof siteYayinlaIstegiIsle>[1]['supabase'],
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonYanit({ hataKodu: 'SUNUCU_YAPILANDIRMA_HATASI' }, 500, istek);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return await siteYayinlaIstegiIsle(istek, { supabase });
});
