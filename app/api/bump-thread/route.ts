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

    const body = await request.json();
    const { threadId } = body;
    if (!threadId) return NextResponse.json({ error: "Нет threadId" }, { status: 400 });

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    await supabase
      .from("posts")
      .update({ bumped_at: new Date().toISOString() })
      .eq("id", threadId);

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: "Внутренняя ошибка" }, { status: 500 });
  }
}
