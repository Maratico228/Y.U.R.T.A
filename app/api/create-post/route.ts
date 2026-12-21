import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const ALLOWED_BOARDS = [
  "general", "conf", "flood",
  "gamedev", "retro", "vn", "tech", "hardware", "science", "books", "cinema", "anime", "manga", "music", "art", "memes",
  "life", "lifesport", "fit", "food", "travel", "pets", "money",
  "humanities", "engineering", "sport", "ecology", "economy", "oil", "law", "polytech",
];

const MAX_CONTENT = 5000;
const MAX_NICKNAME = 40;

// Rate limiting: Map<ip, {count, resetAt}>
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60_000; // 1 минута
const MAX_POSTS_PER_MINUTE = 5;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const rec = rateLimitMap.get(ip) || { count: 0, resetAt: now + RATE_WINDOW_MS };
  
  if (now > rec.resetAt) {
    rec.count = 0;
    rec.resetAt = now + RATE_WINDOW_MS;
  }
  
  rec.count++;
  rateLimitMap.set(ip, rec);
  
  return rec.count <= MAX_POSTS_PER_MINUTE;
}

export async function POST(request: Request) {
  try {
    // 1. Rate limiting по IP
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!checkRateLimit(ip)) {
      return NextResponse.json({ error: "Слишком много запросов, подожди минуту" }, { status: 429 });
    }

    const body = await request.json();
    const { board_slug, nickname, content, image_url, parent_id, is_spoiler, captchaToken } = body;

    // 2. Валидация входных данных
    if (!ALLOWED_BOARDS.includes(board_slug)) {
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

    if (nickname && String(nickname).length > MAX_NICKNAME) {
      return NextResponse.json({ error: `Ник слишком длинный (макс ${MAX_NICKNAME} символов)` }, { status: 400 });
    }

    // 3. Проверка капчи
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
    if (ip !== "unknown") form.set("remoteip", ip);

    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const verifyData: any = await verifyRes.json();

    if (!verifyData.success) {
      return NextResponse.json({ 
        error: "Капча не пройдена", 
        codes: verifyData["error-codes"] || [] 
      }, { status: 403 });
    }

    // 4. Получение user_id из токена клиента
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");

    // Используем ANON ключ для auth операций (не service_role!)
    const publicClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    let userId: string | null = null;

    if (token) {
      const { data: { user }, error } = await publicClient.auth.getUser(token);
      if (!error && user) {
        userId = user.id;
      }
    }

    // Если нет сессии — создаём анонимную
    if (!userId) {
      const { data: { user }, error } = await publicClient.auth.signInAnonymously({
        options: { captchaToken }
      });
      if (!error && user) {
        userId = user.id;
      }
    }

    // 5. Вставка поста через service_role (обходит RLS)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("posts")
      .insert({
        board_slug,
        nickname: nickname ? String(nickname).trim().slice(0, MAX_NICKNAME) : null,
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
      return NextResponse.json({ error: "Ошибка базы данных" }, { status: 500 });
    }

    // 6. Возвращаем токен сессии клиенту
    const { data: { session } } = await publicClient.auth.getSession();

    // Сохраняем snapshot активных титулов в пост
    if (userId) {
      const { data: activeTitles } = await supabase
        .from("user_titles")
        .select("title_id, titles(*)")
        .eq("user_id", userId)
        .eq("is_active", true);

      const snapshot = (activeTitles || [])
        .map((d: any) => d.titles)
        .filter(Boolean)
        .slice(0, 3);

      if (data && data[0]) {
        await supabase
          .from("posts")
          .update({ title_snapshot: snapshot })
          .eq("id", data[0].id);
      }
    }

    return NextResponse.json({ success: true, data });

    return NextResponse.json({ 
      success: true, 
      data,
      sessionToken: session?.access_token || null
    });
  } catch (e: any) {
    console.error("[create-post] crash:", e);
    return NextResponse.json({ error: "Внутренняя ошибка сервера" }, { status: 500 });
  }
}
