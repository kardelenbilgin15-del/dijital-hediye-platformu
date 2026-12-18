import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  jsonYanit,
  supabaseSunucuYapilandirmasiAl,
} from '../_shared/guvenlik.ts';
import { siteErisimIstegiIsle } from './isleyici.ts';

Deno.serve(async (istek) => {
  if (istek.method === 'OPTIONS' || istek.method !== 'POST') {
    return await siteErisimIstegiIsle(istek, {
      supabase: null as unknown as Parameters<typeof siteErisimIstegiIsle>[1]['supabase'],
    });
  }

  const yapilandirma = supabaseSunucuYapilandirmasiAl();
  if (!yapilandirma) {
    return jsonYanit({ hataKodu: 'SUNUCU_YAPILANDIRMA_HATASI' }, 500, istek);
  }

  const supabase = createClient(yapilandirma.url, yapilandirma.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return await siteErisimIstegiIsle(istek, { supabase });
});
