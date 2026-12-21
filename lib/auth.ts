import { getSupabase } from "./supabase";

export async function ensureAnonymousSession(): Promise<string | null> {
  const supabase = getSupabase();
  let { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) {
      console.warn("Anonymous sign-in failed:", error);
      return null;
    }
    session = data.session;
  }
  
  return session?.user?.id || null;
}
