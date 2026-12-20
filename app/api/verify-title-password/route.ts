import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createHash } from "crypto";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, password } = body;

    if (!userId || !password) {
      return NextResponse.json({ error: "Нет данных" }, { status: 400 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const hash = createHash("sha256").update(password).digest("hex");

    const { data } = await supabase
      .from("title_passwords")
      .select("id")
      .eq("user_id", userId)
      .eq("password_hash", hash)
      .single();

    if (!data) {
      return NextResponse.json({ error: "Неверный пароль" }, { status: 403 });
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Ошибка" }, { status: 500 });
  }
}
