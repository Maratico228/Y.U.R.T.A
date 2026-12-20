import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createHash, scryptSync, timingSafeEqual } from "crypto";

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 10;

export async function POST(request: Request) {
  try {
    // 1. Валидация токена
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) {
      return NextResponse.json({ error: "Нет сессии" }, { status: 401 });
    }

    const publicClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data: { user }, error: authErr } = await publicClient.auth.getUser(token);
    if (authErr || !user) {
      return NextResponse.json({ error: "Невалидная сессия" }, { status: 401 });
    }

    const userId = user.id;

    // 2. Rate limiting
    const now = Date.now();
    const rec = attempts.get(userId) || { count: 0, resetAt: now + WINDOW_MS };
    if (now > rec.resetAt) {
      rec.count = 0;
      rec.resetAt = now + WINDOW_MS;
    }
    rec.count++;
    attempts.set(userId, rec);
    
    if (rec.count > MAX_ATTEMPTS) {
      return NextResponse.json({ error: "Слишком много попыток" }, { status: 429 });
    }

    // 3. Валидация входных данных
    const body = await request.json();
    const { password } = body;
    
    if (!password || typeof password !== "string") {
      return NextResponse.json({ error: "Нет пароля" }, { status: 400 });
    }

    if (password.length < 10) {
      return NextResponse.json({ error: "Неверный пароль" }, { status: 403 });
    }

    // 4. Получение хеша из БД
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data } = await supabase
      .from("title_passwords")
      .select("password_hash")
      .eq("user_id", userId)
      .single();

    if (!data) {
      return NextResponse.json({ error: "Пароль не задан" }, { status: 404 });
    }

    const stored = data.password_hash;
    let ok = false;

    // 5. Сравнение хешей (поддержка обоих форматов)
    if (stored.includes(":")) {
      // Новый формат: scrypt + соль
      const [salt, storedHash] = stored.split(":");
      try {
        const testHash = scryptSync(password, salt, 64);
        ok = timingSafeEqual(testHash, Buffer.from(storedHash, "hex"));
      } catch {
        ok = false;
      }
    } else {
      // Старый формат: sha256
      const testHash = createHash("sha256").update(password).digest("hex");
      ok = testHash === stored;
    }

    if (!ok) {
      return NextResponse.json({ error: "Неверный пароль" }, { status: 403 });
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    console.error("[verify-title-password] crash:", e);
    return NextResponse.json({ error: "Внутренняя ошибка" }, { status: 500 });
  }
}
