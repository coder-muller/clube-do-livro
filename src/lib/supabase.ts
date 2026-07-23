import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/*
  Cliente Supabase criado a partir das variáveis de ambiente do Vite.
  Enquanto elas não estiverem definidas (primeiro uso, antes de configurar o
  painel), `supabase` é null e a interface mostra as instruções de setup em vez
  de quebrar.
*/

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!)
  : null;
