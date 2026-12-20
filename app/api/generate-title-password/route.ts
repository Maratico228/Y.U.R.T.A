import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { randomBytes, scryptSync } from "crypto";

export async function POST(request: Request) {
  try {
    // 1. Берём токен из заголовка, НЕ из тела
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return NextResponse.json({ error: "Нет сессии" }, { status: 401 });

    // 2. Валидируем токен и получаем НАСТОЯЩИЙ userId
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: "Невалидная сессия" }, { status: 401 });

    const userId = user.id;

    // 3. Проверяем, не генерировал ли уже
    const { data: existing } = await supabase
      .from("title_passwords")
      .select("id")
      .eq("user_id", userId)
      .single();
    if (existing) {
      return NextResponse.json({ error: "Пароль уже существует" }, { status: 400 });
    }

    // 4. Генерируем пароль и хешируем С СОЛЬЮ (scrypt)
    const password = Math.random().toString(36).substring(2, 15) +
                     Math.random().toString(36).substring(2, 15);
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(password, salt, 64).toString("hex");
    const stored = `${salt}:${hash}`;

    await supabase
      .from("title_passwords")
      .insert({ user_id: userId, password_hash: stored });

    return NextResponse.json({ password });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Ошибка" }, { status: 500 });
  }
}
