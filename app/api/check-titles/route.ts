import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// Rate limiting
const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 20;

export async function POST(request: Request) {
  try {
    // 1. Валидация токена
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) {
      return NextResponse.json({ error: "Нет сессии" }, { status: 401 });
    }

    // 2. Валидация пользователя через ANON ключ
    const publicClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data: { user }, error: authErr } = await publicClient.auth.getUser(token);
    if (authErr || !user) {
      return NextResponse.json({ error: "Невалидная сессия" }, { status: 401 });
    }

    const userId = user.id;

    // 3. Rate limiting
    const now = Date.now();
    const rec = attempts.get(userId) || { count: 0, resetAt: now + WINDOW_MS };
    if (now > rec.resetAt) {
      rec.count = 0;
      rec.resetAt = now + WINDOW_MS;
    }
    rec.count++;
    attempts.set(userId, rec);
    
    if (rec.count > MAX_ATTEMPTS) {
      return NextResponse.json({ error: "Слишком много запросов" }, { status: 429 });
    }

    // 4. Получение постов через service_role
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: posts, error: postsErr } = await supabase
      .from("posts")
      .select("id, parent_id, board_slug, image_url, content, created_at")
      .eq("user_id", userId);

    if (postsErr) {
      console.error("[check-titles] posts error:", postsErr);
      return NextResponse.json({ error: "Ошибка загрузки постов" }, { status: 500 });
    }

    if (!posts || posts.length === 0) {
      return NextResponse.json({ titles: [] });
    }

    // 5. Подсчёт статистики
    const threads = posts.filter((p: any) => !p.parent_id);
    const replies = posts.filter((p: any) => p.parent_id);
    const boards = new Set(posts.map((p: any) => p.board_slug));
    const images = posts.filter((p: any) => p.image_url && /\.(jpg|jpeg|png|gif|webp)$/i.test(p.image_url));
    const audios = posts.filter((p: any) => p.image_url && /\.(mp3|wav|ogg|m4a)$/i.test(p.image_url));
    const hasNightPost = posts.some((p: any) => {
      const h = new Date(p.created_at).getHours();
      return h >= 0 && h < 5;
    });
    const hasLongPost = posts.some((p: any) => p.content && p.content.length > 1000);

    const stats = {
      post_count: threads.length,
      reply_count: replies.length,
      boards_count: boards.size,
      night_post: hasNightPost ? 1 : 0,
      audio_count: audios.length,
      image_count: images.length,
      long_post: hasLongPost ? 1 : 0,
    };

    // 6. Получение текущих титулов
    const { data: owned } = await supabase
      .from("user_titles")
      .select("title_id")
      .eq("user_id", userId);
    const ownedIds = new Set((owned || []).map((o: any) => o.title_id));

    // 7. Получение всех доступных титулов
    const { data: allTitles } = await supabase.from("titles").select("*");
    if (!allTitles) return NextResponse.json({ titles: [] });

    // 8. Определение новых титулов
    const toAward = allTitles.filter((t: any) => {
      const conditionMet = stats[t.condition_type as keyof typeof stats] >= t.condition_value;
      return !ownedIds.has(t.id) && conditionMet;
    });

    // 9. Начисление титулов
    if (toAward.length > 0) {
      const { error: insertErr } = await supabase.from("user_titles").insert(
        toAward.map((t: any) => ({ user_id: userId, title_id: t.id }))
      );
      if (insertErr) {
        console.error("[check-titles] insert error:", insertErr);
      }
    }

    return NextResponse.json({ titles: toAward });
  } catch (e: any) {
    console.error("[check-titles] crash:", e);
    return NextResponse.json({ error: "Внутренняя ошибка" }, { status: 500 });
  }
}
