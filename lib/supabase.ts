import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Кэш для запросов
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_TTL = 60_000; // 1 минута

export function getSupabase() {
  return supabase;
}

// Кэшированный fetch для частых запросов
export async function cachedFetch(
  table: string,
  query: string,
  filters?: { column: string; value: any }[]
) {
  const key = `${table}:${query}:${JSON.stringify(filters || [])}`;
  const cached = cache.get(key);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  let q = supabase.from(table).select(query);
  if (filters) {
    filters.forEach(f => {
      q = q.eq(f.column, f.value);
    });
  }

  const { data, error } = await q;
  
  if (!error && data) {
    cache.set(key, { data, timestamp: Date.now() });
  }

  return data;
}

// Очистка кэша (вызывать при создании поста)
export function clearCache() {
  cache.clear();
}
