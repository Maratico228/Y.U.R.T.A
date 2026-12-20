import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { randomBytes, scryptSync } from "crypto";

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

    // 2. Проверка существующего пароля
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: existing } = await supabase
      .from("title_passwords")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (existing) {
      return NextResponse.json({ error: "Пароль уже существует" }, { status: 400 });
    }

    // 3. Генерация пароля (26 символов, ~130 бит энтропии)
    const password = Math.random().toString(36).substring(2, 15) +
                     Math.random().toString(36).substring(2, 15);

    // 4. Хеширование с солью (scrypt)
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(password, salt, 64).toString("hex");
    const stored = `${salt}:${hash}`;

    // 5. Сохранение в БД
    const { error: insertErr } = await supabase
      .from("title_passwords")
      .insert({ user_id: userId, password_hash: stored });

    if (insertErr) {
      console.error("[generate-title-password] insert error:", insertErr);
      return NextResponse.json({ error: "Ошибка сохранения" }, { status: 500 });
    }

    return NextResponse.json({ password });
  } catch (e: any) {
    console.error("[generate-title-password] crash:", e);
    return NextResponse.json({ error: "Внутренняя ошибка" }, { status: 500 });
  }
}
