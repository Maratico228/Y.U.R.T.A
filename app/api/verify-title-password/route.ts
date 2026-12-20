import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { scryptSync, timingSafeEqual } from "crypto";

// Rate-limit: Map<userId, {count, resetAt}>
const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000; // 1 минута
const MAX_ATTEMPTS = 10;

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return NextResponse.json({ error: "Нет сессии" }, { status: 401 });

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: "Невалидная сессия" }, { status: 401 });

    const userId = user.id;

    // Rate-limit
    const now = Date.now();
    const rec = attempts.get(userId) || { count: 0, resetAt: now + WINDOW_MS };
    if (now > rec.resetAt) { rec.count = 0; rec.resetAt = now + WINDOW_MS; }
    rec.count++;
    attempts.set(userId, rec);
    if (rec.count > MAX_ATTEMPTS) {
      return NextResponse.json({ error: "Слишком много попыток, подожди минуту" }, { status: 429 });
    }

    const body = await request.json();
    const { password } = body;
    if (!password) return NextResponse.json({ error: "Нет пароля" }, { status: 400 });

    // 3. Ищем запись по userId из токена
    const { data } = await supabase
      .from("title_passwords")
      .select("password_hash")
      .eq("user_id", userId)
      .single();

    if (!data) {
      return NextResponse.json({ error: "Пароль не задан" }, { status: 404 });
    }

    // 4. Сравниваем через scrypt + timingSafeEqual (защита от timing-атаки)
    const [salt, storedHash] = data.password_hash.split(":");
    const testHash = scryptSync(password, salt, 64);
    const ok = timingSafeEqual(testHash, Buffer.from(storedHash, "hex"));

    if (!ok) {
      return NextResponse.json({ error: "Неверный пароль" }, { status: 403 });
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Ошибка" }, { status: 500 });
  }
}
