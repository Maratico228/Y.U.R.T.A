import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_IDS = 200;

// rate-limit по IP
const rl = new Map<string, { count: number; resetAt: number }>();
const WINDOW = 60_000, LIMIT = 120;

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const rec = rl.get(ip) || { count: 0, resetAt: now + WINDOW };
    if (now > rec.resetAt) { rec.count = 0; rec.resetAt = now + WINDOW; }
    rec.count++; rl.set(ip, rec);
    if (rec.count > LIMIT) return NextResponse.json({ error: "Слишком много запросов" }, { status: 429 });

    const body = await request.json();
    const ids: unknown = body.userIds;
    if (!Array.isArray(ids)) return NextResponse.json({ map: {} });
    const clean = ids.filter((x): x is string => typeof x === "string" && UUID_RE.test(x)).slice(0, MAX_IDS);
    if (clean.length === 0) return NextResponse.json({ map: {} });

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // только АКТИВНЫЕ титулы; пароли/неактивные не отдаём
    const { data, error } = await supabase
      .from("user_titles")
      .select("user_id, titles(name, rarity, color, description)")
      .in("user_id", clean)
      .eq("is_active", true);

    if (error) {
      console.error("[get-titles]", error);
      return NextResponse.json({ map: {} });
    }

    const map: Record<string, any[]> = {};
    for (const row of data || []) {
      if (!row.titles) continue;
      const t = Array.isArray(row.titles) ? row.titles[0] : row.titles;
      if (!t) continue;
      (map[row.user_id] ||= []).push(t);
    }

    return NextResponse.json({ map });
  } catch (e: any) {
    return NextResponse.json({ map: {} });
  }
}
