import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const ALLOWED = [
  "general", "conf", "flood",
  "gamedev", "retro", "vn", "tech", "hardware", "science", "books", "cinema", "anime", "manga", "music", "art", "memes",
  "life", "lifesport", "fit", "food", "travel", "pets", "money",
  "humanities", "engineering", "sport", "ecology", "economy", "oil", "law", "polytech",
];

const MAX_CONTENT = 5000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { board_slug, nickname, content, image_url, parent_id, is_spoiler, captchaToken } = body;

    if (!ALLOWED.includes(board_slug)) {
      return NextResponse.json({ error: "Неверный раздел" }, { status: 400 });
    }

    const hasContent = content && String(content).trim();
    const hasFile = image_url && String(image_url).trim();
    if (!hasContent && !hasFile) {
      return NextResponse.json({ error: "Напиши текст или прикрепи файл" }, { status: 400 });
    }
    if (hasContent && String(content).length > MAX_CONTENT) {
      return NextResponse.json({ error: `Слишком длинный текст (макс ${MAX_CONTENT} символов)` }, { status: 400 });
    }

    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) {
      return NextResponse.json({ error: "Сервер не настроен" }, { status: 500 });
    }
    if (!captchaToken) {
      return NextResponse.json({ error: "Капча не пройдена" }, { status: 403 });
    }

    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", String(captchaToken));
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (ip) form.set("remoteip", ip);

    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const verifyData: any = await verifyRes.json();

    if (!verifyData.success) {
      return NextResponse.json({ error: "Капча не пройдена", codes: verifyData["error-codes"] || [] }, { status: 403 });
    }

    // === ПОЛУЧЕНИЕ USER_ID ===
    // 1. Берём токен из заголовка (если клиент передал)
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");

    // 2. Создаём публичный клиент для auth операций
    const publicClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    let userId: string | null = null;

    if (token) {
      // Пытаемся получить пользователя по токену
      const { data: { user }, error } = await publicClient.auth.getUser(token);
      if (!error && user) {
        userId = user.id;
      }
    }

    // 3. Если пользователя нет — создаём анонимную сессию
    if (!userId) {
      const { data: { user }, error } = await publicClient.auth.signInAnonymously({
        options: { captchaToken }
      });
      if (!error && user) {
        userId = user.id;
      }
    }

    console.log("[create-post] userId:", userId);

    // 4. Вставляем пост через service_role (обходит RLS)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("posts")
      .insert({
        board_slug,
        nickname: nickname ? String(nickname).trim().slice(0, 40) : null,
        content: hasContent ? String(content).trim() : null,
        image_url: hasFile ? String(image_url).trim() : null,
        parent_id: parent_id || null,
        is_spoiler: !!is_spoiler,
        user_id: userId,
        created_at: now,
        bumped_at: now,
      })
      .select();

    if (error) {
      console.error("[create-post] db error:", error);
      return NextResponse.json({ error: "Ошибка базы данных: " + error.message }, { status: 500 });
    }

    // Возвращаем токен сессии клиенту (если создали новую сессию)
    const { data: { session } } = await publicClient.auth.getSession();

    return NextResponse.json({ 
      success: true, 
      data,
      sessionToken: session?.access_token || null
    });
  } catch (e: any) {
    console.error("[create-post] crash:", e);
    return NextResponse.json({ error: e?.message || "Внутренняя ошибка сервера" }, { status: 500 });
  }
}
