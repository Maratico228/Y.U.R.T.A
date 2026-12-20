import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const ALLOWED = [
  // Общие
  "general", "conf", "flood",
  // Интересы
  "gamedev", "retro", "vn", "tech", "hardware", "science", "books", "cinema", "anime", "manga", "music", "art", "memes",
  // Жизнь
  "life", "lifesport", "fit", "food", "travel", "pets", "money",
  // ЮГУ
  "humanities", "engineering", "sport", "ecology", "economy", "oil", "law", "polytech",
];

const MAX_CONTENT = 5000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      board_slug,
      nickname,
      content,
      image_url,
      parent_id,
      is_spoiler,
      captchaToken,
    } = body;

    // --- 1. Проверка раздела ---
    if (!ALLOWED.includes(board_slug)) {
      return NextResponse.json({ error: "Неверный раздел" }, { status: 400 });
    }

    // --- 2. Проверка контента (текст ИЛИ файл) ---
    const hasContent = content && String(content).trim();
    const hasFile = image_url && String(image_url).trim();
    if (!hasContent && !hasFile) {
      return NextResponse.json({ error: "Напиши текст или прикрепи файл" }, { status: 400 });
    }
    if (hasContent && String(content).length > MAX_CONTENT) {
      return NextResponse.json({ error: `Слишком длинный текст (макс ${MAX_CONTENT} символов)` }, { status: 400 });
    }

    // --- 3. Проверка капчи ---
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) {
      return NextResponse.json({ error: "Сервер не настроен (TURNSTILE_SECRET_KEY)" }, { status: 500 });
    }
    if (!captchaToken) {
      return NextResponse.json({ error: "Капча не пройдена", codes: ["missing-input-response"] }, { status: 403 });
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
      console.error("[create-post] captcha rejected:", verifyData["error-codes"]);
      return NextResponse.json(
        { error: "Капча не пройдена", codes: verifyData["error-codes"] || [] },
        { status: 403 }
      );
    }

    // --- 4. Получаем user_id из анонимной сессии ---
    const supabaseAuth = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    let userId: string | null = null;
    try {
      const { data } = await supabaseAuth.auth.getUser();
      userId = data?.user?.id || null;
    } catch (e) {
      console.warn("[create-post] user_id не получен:", e);
    }

    // --- 5. Вставка поста ---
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
      return NextResponse.json(
        { error: "Ошибка базы данных: " + error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (e: any) {
    console.error("[create-post] crash:", e);
    return NextResponse.json(
      { error: e?.message || "Внутренняя ошибка сервера" },
      { status: 500 }
    );
  }
}
