"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";
import { Turnstile } from "@marsidev/react-turnstile";

const P = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></>,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  check: <path d="M20 6 9 17l-5-5" />,
  dice: <><rect width="18" height="18" x="3" y="3" rx="3"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="8" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="8" cy="16" r="1"/><circle cx="16" cy="16" r="1"/></>,
  send: <><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></>,
  trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></>,
  home: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
};

function I({ d, className = "w-4 h-4", fill = false }: { d: React.ReactNode; className?: string; fill?: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {d}
    </svg>
  );
}

const ADJECTIVES = ["Тихий", "Быстрый", "Мрачный", "Весёлый", "Странный", "Древний", "Квантовый", "Пиксельный", "Неоновый", "Тёмный", "Яркий", "Ленивый", "Безумный", "Спокойный", "Грозный"];
const NOUNS = ["Волк", "Код", "Мем", "Призрак", "Странник", "Хакер", "Поэт", "Дзен", "Хаос", "Сигнал", "Эхо", "Поток", "Сон", "Кофе", "Глитч"];
const genNick = () => `${ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)]}_${NOUNS[Math.floor(Math.random() * NOUNS.length)]}_${Math.floor(Math.random() * 99)}`;

export default function ChatPage() {
  const [isDark, setIsDark] = useState(true);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [nickname, setNickname] = useState("Аноним");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  // Модалка ника
  const [nickModal, setNickModal] = useState(false);
  const [nickDraft, setNickDraft] = useState("");
  const nickInputRef = useRef<HTMLInputElement>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<any>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== "light") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else setIsDark(false);
    const saved = localStorage.getItem("chat_nickname");
    if (saved) setNickname(saved);
    checkAuth();
    fetchHistory();
    subscribe();
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // Закрытие модалки по Esc + автофокус
  useEffect(() => {
    if (!nickModal) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setNickModal(false); };
    document.addEventListener("keydown", onKey);
    setTimeout(() => nickInputRef.current?.focus(), 50);
    return () => document.removeEventListener("keydown", onKey);
  }, [nickModal]);

  const checkAuth = async () => {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    if (session) setUserId(session.user.id);
  };

  const fetchHistory = async () => {
    const supabase = getSupabase();
    const { data } = await supabase.from("chat_messages").select("*").order("created_at", { ascending: false }).limit(50);
    if (data) setMessages(data.reverse());
    setLoading(false);
  };

  const subscribe = () => {
    const supabase = getSupabase();
    supabase
      .channel("public:chat_messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (payload: any) => {
        setMessages(prev => prev.some(m => m.id === payload.new.id) ? prev : [...prev, payload.new]);
      })
      .subscribe();
  };

  const openNickModal = () => { setNickDraft(nickname); setNickModal(true); };
  const saveNick = () => {
    const clean = nickDraft.trim().slice(0, 20) || "Аноним";
    setNickname(clean);
    localStorage.setItem("chat_nickname", clean);
    setNickModal(false);
  };
  const rollNick = () => { const n = genNick(); setNickDraft(n); nickInputRef.current?.focus(); };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || sending || !captchaToken) return;
    setSending(true); setError(null);
    try {
      const res = await fetch("/api/chat-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: input.trim(), nickname, userId, captchaToken }),
      });
      const result = await res.json();
      if (!res.ok) setError(result.error || "Ошибка отправки");
      else { setInput(""); setCaptchaToken(null); if (turnstileRef.current) turnstileRef.current.reset(); }
    } catch { setError("Сетевая ошибка"); }
    finally { setSending(false); inputRef.current?.focus(); }
  };

  const fmtTime = (iso: string) => { const d = new Date(iso); return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`; };

  return (
    <main className="h-screen flex flex-col bg-slate-100 dark:bg-[#0b141a] text-slate-900 dark:text-slate-200 font-sans">
      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 px-3 sm:px-4 py-2.5 shrink-0">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" style={{ height: "30px", width: "auto" }} className="dark:brightness-0 dark:invert" />
            <span className="font-black uppercase tracking-wider">Анон-чат</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/titles" className="flex items-center gap-1.5 text-sm font-bold text-blue-700 dark:text-blue-400 hover:underline"><I d={P.trophy} className="w-4 h-4" /><span className="hidden sm:inline">Титулы</span></a>
            <a href="/" className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"><I d={P.home} className="w-4 h-4" /><span className="hidden sm:inline">Главная</span></a>
            <button onClick={() => { if (isDark) { document.documentElement.classList.remove("dark"); localStorage.setItem("theme", "light"); setIsDark(false); } else { document.documentElement.classList.add("dark"); localStorage.setItem("theme", "dark"); setIsDark(true); } }} className="p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300"><I d={isDark ? P.sun : P.moon} className="w-4 h-4" /></button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto yurta-scroll">
        <div className="max-w-3xl mx-auto px-3 sm:px-4 py-4 flex flex-col gap-2">
          {loading ? (
            <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
          ) : messages.length === 0 ? (
            <div className="text-center py-20 text-slate-500">Чат пуст. Напиши первое сообщение.</div>
          ) : (
            messages.map((m: any) => (
              <div key={m.id} className="bg-white dark:bg-[#1a282d] rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2">
                <div className="flex items-center gap-2 text-xs mb-0.5 flex-wrap">
                  <span className="font-bold text-blue-700 dark:text-blue-400">{m.nickname}</span>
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
            <button type="button" onClick={openNickModal}
              className="shrink-0 px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition max-w-[120px] truncate"
              title="Сменить ник">
              {nickname}
            </button>
            <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)}
              placeholder="Напиши сообщение..." maxLength={500}
              className="flex-1 border border-slate-300 dark:border-slate-700 bg-transparent rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
            <button type="submit" disabled={sending || !input.trim() || !captchaToken}
              className={`shrink-0 w-10 h-10 rounded-lg font-bold text-sm transition flex items-center justify-center ${sending || !input.trim() || !captchaToken ? "bg-slate-400 text-white cursor-not-allowed" : "bg-blue-700 hover:bg-blue-600 text-white"}`}>
              <I d={P.send} className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-2 flex justify-center">
            <Turnstile ref={turnstileRef} siteKey="0x4AAAAAAF9rxOxsJCAeQlCH"
              options={{ theme: isDark ? "dark" : "light", language: "ru" }}
              onSuccess={(token) => setCaptchaToken(token)}
              onError={() => setError("Капча не загрузилась")} />
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5 px-1 text-center">Нажми на ник, чтобы сменить. Максимум 500 символов.</p>
        </div>
      </div>

      {/* Модалка ввода ника */}
      {nickModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60" onClick={() => setNickModal(false)} />
          <div className="relative bg-white dark:bg-[#1a282d] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl p-5 w-full max-w-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg">Твой ник</h3>
              <button onClick={() => setNickModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"><I d={P.close} className="w-5 h-5" /></button>
            </div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1.5">Максимум 20 символов</label>
            <input ref={nickInputRef} type="text" value={nickDraft} onChange={(e) => setNickDraft(e.target.value)} maxLength={20}
              onKeyDown={(e) => { if (e.key === "Enter") saveNick(); }}
              className="w-full border border-slate-300 dark:border-slate-700 bg-transparent rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
            <div className="flex items-center gap-2 mt-4">
              <button type="button" onClick={rollNick}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition">
                <I d={P.dice} className="w-4 h-4" /> Случайный
              </button>
              <div className="flex-1" />
              <button type="button" onClick={() => setNickModal(false)}
                className="px-4 py-2 rounded-lg text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition">Отмена</button>
              <button type="button" onClick={saveNick}
                className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-bold transition">Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
