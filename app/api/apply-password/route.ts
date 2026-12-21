import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createHash, scryptSync, timingSafeEqual } from "crypto";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return NextResponse.json({ error: "Нет сессии" }, { status: 401 });

    const publicClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data: { user }, error: authErr } = await publicClient.auth.getUser(token);
    if (authErr || !user) return NextResponse.json({ error: "Невалидная сессия" }, { status: 401 });

    const userId = user.id;
    const body = await request.json();
    const { password } = body;
    if (!password || typeof password !== "string") {
      return NextResponse.json({ error: "Нет пароля" }, { status: 400 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Получаем хеш из БД
    const { data } = await supabase
      .from("title_passwords")
      .select("password_hash")
      .eq("user_id", userId)
      .single();

    if (!data) {
      return NextResponse.json({ error: "Пароль не задан. Сначала создай пост." }, { status: 404 });
    }

    const stored = data.password_hash;
    let ok = false;

    if (stored.includes(":")) {
      const [salt, storedHash] = stored.split(":");
      try {
        const testHash = scryptSync(password, salt, 64);
        ok = timingSafeEqual(testHash, Buffer.from(storedHash, "hex"));
      } catch { ok = false; }
    } else {
      const testHash = createHash("sha256").update(password).digest("hex");
      ok = testHash === stored;
    }

    if (!ok) {
      return NextResponse.json({ error: "Неверный пароль" }, { status: 403 });
    }

    // Начисляем титулы
    const { data: posts } = await supabase
      .from("posts")
      .select("id, parent_id, board_slug, image_url, content, created_at")
      .eq("user_id", userId);

    let activeTitles: any[] = [];

    if (posts && posts.length > 0) {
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

      const { data: owned } = await supabase
        .from("user_titles")
        .select("title_id")
        .eq("user_id", userId);
      const ownedIds = new Set((owned || []).map((o: any) => o.title_id));

      const { data: allTitles } = await supabase.from("titles").select("*");
      if (allTitles) {
        const toAward = allTitles.filter((t: any) =>
          !ownedIds.has(t.id) && stats[t.condition_type as keyof typeof stats] >= t.condition_value
        );
        if (toAward.length > 0) {
          await supabase.from("user_titles").insert(
            toAward.map((t: any) => ({ user_id: userId, title_id: t.id }))
          );
        }
      }
    }

    // Получаем все активные титулы
    const { data: activeData } = await supabase
      .from("user_titles")
      .select("title_id, titles(*)")
      .eq("user_id", userId)
      .eq("is_active", true);

    activeTitles = (activeData || [])
      .map((d: any) => d.titles)
      .filter(Boolean)
      .slice(0, 3);

    return NextResponse.json({ success: true, activeTitles });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Ошибка" }, { status: 500 });
  }
}
