import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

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
    if (authErr || !user) {
      console.error("[check-titles] auth error:", authErr);
      return NextResponse.json({ error: "Невалидная сессия" }, { status: 401 });
    }

    const userId = user.id;
    console.log("[check-titles] userId:", userId);

    // Получаем все посты пользователя
    const { data: posts, error: postsErr } = await supabase
      .from("posts")
      .select("id, parent_id, board_slug, image_url, content, created_at")
      .eq("user_id", userId);

    if (postsErr) {
      console.error("[check-titles] posts error:", postsErr);
      return NextResponse.json({ error: "Ошибка загрузки постов" }, { status: 500 });
    }

    console.log("[check-titles] posts count:", posts?.length || 0);

    if (!posts || posts.length === 0) {
      return NextResponse.json({ titles: [] });
    }

    const threads = posts.filter((p: any) => !p.parent_id);
    const replies = posts.filter((p: any) => p.parent_id);
    const boards = new Set(posts.map((p: any) => p.board_slug));
    const images = posts.filter((p: any) => p.image_url && /\.(jpg|jpeg|png|gif|webp)/i.test(p.image_url));
    const audios = posts.filter((p: any) => p.image_url && /\.(mp3|wav|ogg|m4a)/i.test(p.image_url));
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

    console.log("[check-titles] stats:", stats);

    const { data: owned } = await supabase
      .from("user_titles")
      .select("title_id")
      .eq("user_id", userId);
    const ownedIds = new Set((owned || []).map((o: any) => o.title_id));

    const { data: allTitles } = await supabase.from("titles").select("*");
    if (!allTitles) return NextResponse.json({ titles: [] });

    console.log("[check-titles] allTitles count:", allTitles.length);

    const toAward = allTitles.filter((t: any) => {
      const conditionMet = stats[t.condition_type as keyof typeof stats] >= t.condition_value;
      console.log(`[check-titles] title ${t.name}: ${t.condition_type}=${stats[t.condition_type as keyof typeof stats]} >= ${t.condition_value} = ${conditionMet}`);
      return !ownedIds.has(t.id) && conditionMet;
    });

    console.log("[check-titles] toAward count:", toAward.length);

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
    return NextResponse.json({ error: e?.message || "Ошибка" }, { status: 500 });
  }
}
