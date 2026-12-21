import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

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
    const { titleId, isActive } = body;

    if (!titleId || typeof isActive !== "boolean") {
      return NextResponse.json({ error: "Неверные данные" }, { status: 400 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Проверяем, что титул принадлежит пользователю
    const { data: existing } = await supabase
      .from("user_titles")
      .select("id")
      .eq("user_id", userId)
      .eq("title_id", titleId)
      .single();

    if (!existing) {
      return NextResponse.json({ error: "Титул не найден" }, { status: 404 });
    }

    // Если активируем — проверяем лимит 3
    if (isActive) {
      const { count } = await supabase
        .from("user_titles")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_active", true);
      
      if (count && count >= 3) {
        return NextResponse.json({ error: "Максимум 3 активных титула" }, { status: 400 });
      }
    }

    await supabase
      .from("user_titles")
      .update({ is_active: isActive })
      .eq("user_id", userId)
      .eq("title_id", titleId);

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Ошибка" }, { status: 500 });
  }
}
