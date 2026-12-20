import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const lastPost = new Map<string, number>();
const COOLDOWN = 3000;
const MAX_LEN = 500;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { content, nickname, userId, captchaToken } = body;

    if (!content || !String(content).trim()) {
      return NextResponse.json({ error: "Пустое сообщение" }, { status: 400 });
    }
    if (String(content).length > MAX_LEN) {
      return NextResponse.json({ error: `Максимум ${MAX_LEN} символов` }, { status: 400 });
    }
    if (!captchaToken) {
      return NextResponse.json({ error: "Капча не пройдена" }, { status: 403 });
    }

    // Проверка капчи
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) {
      return NextResponse.json({ error: "Сервер не настроен" }, { status: 500 });
    }

    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", captchaToken);
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (ip) form.set("remoteip", ip);

    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });
    const verifyData: any = await verifyRes.json();

    if (!verifyData.success) {
      return NextResponse.json({ error: "Капча не пройдена" }, { status: 403 });
    }

    const ipKey = ip || "unknown";
    const now = Date.now();
    const last = lastPost.get(ipKey) || 0;
    if (now - last < COOLDOWN) {
      return NextResponse.json({ error: "Подожди пару секунд" }, { status: 429 });
    }
    lastPost.set(ipKey, now);

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        content: String(content).trim(),
        nickname: String(nickname || "Аноним").slice(0, 20),
        user_id: userId || null,
      })
      .select();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, data });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Ошибка" }, { status: 500 });
  }
}
