"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";
import { Turnstile } from "@marsidev/react-turnstile";

export default function ChatPage() {
  const [isDark, setIsDark] = useState(true);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [nickname, setNickname] = useState("Аноним");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaReady, setCaptchaReady] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userTitles, setUserTitles] = useState<any[]>([]);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<any>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== "light") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else setIsDark(false);

    const savedNick = localStorage.getItem("chat_nickname");
    if (savedNick) setNickname(savedNick);

    checkAuth();
    fetchHistory();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const checkAuth = async () => {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      setUserId(session.user.id);
      const { data: titles } = await supabase
        .from("user_titles")
        .select("title_id, is_active, titles(*)")
        .eq("user_id", session.user.id)
        .eq("is_active", true);
      setUserTitles((titles || []).map((t: any) => t.titles).filter(Boolean));
    }
  };

  const fetchHistory = async () => {
    const supabase = getSupabase();
    const { data } = await supabase
      .from("chat_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (data) setMessages(data.reverse());
    setLoading(false);
  };

  const subscribe = () => {
    const supabase = getSupabase();
    const channel = supabase
      .channel("public:chat_messages")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "chat_messages" },
        (payload: any) => {
          setMessages(prev => {
            if (prev.some(m => m.id === payload.new.id)) return prev;
            return [...prev, payload.new];
          });
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  };

  useEffect(() => {
    if (!loading) {
      const cleanup = subscribe();
      return cleanup;
    }
  }, [loading]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending || !captchaToken) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/chat-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: input.trim(), nickname, userId, captchaToken }),
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error || "Ошибка отправки");
      } else {
        setInput("");
        setCaptchaToken(null);
        if (turnstileRef.current) turnstileRef.current.reset();
      }
    } catch {
      setError("Сетевая ошибка");
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const changeNickname = () => {
    const newNick = prompt("Новый ник (макс 20 символов):", nickname);
    if (newNick && newNick.trim()) {
      const trimmed = newNick.trim().slice(0, 20);
      setNickname(trimmed);
      localStorage.setItem("chat_nickname", trimmed);
    }
  };

  const fmtTime = (iso: string) => {
    const d = new Date(iso);
    return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
  };

  const rarityColors: Record<string, string> = {
    common: "text-gray-600 dark:text-gray-400",
    rare: "text-blue-600 dark:text-blue-400",
    epic: "text-purple-600 dark:text-purple-400",
    legendary: "text-yellow-600 dark:text-yellow-400",
  };

  return (
    <main className="h-screen flex flex-col bg-slate-100 dark:bg-[#0b141a] text-slate-900 dark:text-slate-200 font-sans">
      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 px-3 sm:px-4 py-2.5 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" style={{ height: "30px", width: "auto" }} className="dark:brightness-0 dark:invert" />
            <span className="font-black uppercase tracking-wider">Анон-чат</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/titles" className="text-sm font-bold text-blue-700 dark:text-blue-400 hover:underline hidden sm:inline">Титулы</a>
            <a href="/" className="text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">Главная</a>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto yurta-scroll">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 flex flex-col gap-2">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              Чат пуст. Напиши первое сообщение.
            </div>
          ) : (
            messages.map((m: any) => (
              <div key={m.id} className="bg-white dark:bg-[#1a282d] rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2">
                <div className="flex items-center gap-2 text-xs mb-0.5 flex-wrap">
                  <button onClick={changeNickname} className="font-bold text-blue-700 dark:text-blue-400 hover:underline">
                    {m.nickname}
                  </button>
                  {m.user_titles?.map((t: any) => (
                    <span key={t.id} className={`text-[10px] font-bold uppercase ${rarityColors[t.rarity]}`}>
                      {t.name}
                    </span>
                  ))}
                  <span className="text-slate-400">{fmtTime(m.created_at)}</span>
                </div>
                <div className="text-sm whitespace-pre-wrap break-words">{m.content}</div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="bg-white dark:bg-[#1a282d] border-t border-slate-200 dark:border-slate-800 p-3 shrink-0">
        <div className="max-w-3xl mx-auto">
          {error && <div className="text-xs text-red-500 mb-2 px-1">{error}</div>}
          <form onSubmit={send} className="flex items-center gap-2">
            <button type="button" onClick={changeNickname}
              className="shrink-0 px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition">
              {nickname}
            </button>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Напиши сообщение..."
              maxLength={500}
              className="flex-1 border border-slate-300 dark:border-slate-700 bg-transparent rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
            <button type="submit" disabled={sending || !input.trim() || !captchaToken}
              className={`shrink-0 px-4 py-2 rounded-lg font-bold text-sm transition ${sending || !input.trim() || !captchaToken ? "bg-slate-400 text-white cursor-not-allowed" : "bg-blue-700 hover:bg-blue-600 text-white"}`}>
              {sending ? "..." : "→"}
            </button>
          </form>
          <div className="mt-2 flex flex-col items-center gap-1">
            <Turnstile
              ref={turnstileRef}
              siteKey="0x4AAAAAAF9rxOxsJCAeQlCH"
              options={{ theme: isDark ? "dark" : "light", language: "ru" }}
              onSuccess={(token) => setCaptchaToken(token)}
              onError={() => setError("Капча не загрузилась")}
            />
            <span className={`text-[10px] ${captchaToken ? "text-green-600" : "text-slate-400"}`}>
              {captchaToken ? "✓ Капча пройдена" : "Пройди капчу для отправки"}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5 px-1">
            Нажми на ник, чтобы сменить. Максимум 500 символов.
          </p>
        </div>
      </div>
    </main>
  );
}
