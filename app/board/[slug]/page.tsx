"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabase, cachedFetch, clearCache } from "@/lib/supabase";
import { Turnstile } from "@marsidev/react-turnstile";
import { boardBySlug } from "@/lib/boards";
import Sidebar from "@/components/Sidebar";
import TitleToast from "@/components/TitleToast";

const TEXT_EMOJIS = [
  "ಠ_ಠ", "( ͡° ͜ʖ ͡°)", ":3", "¯\\_(ツ)_/¯", "(╯°□°)╯︵ ┻━┻",
  "ヽ(´ー｀)┌", "＼(＾▽＾)／", "(⌐■_■)", "(☭ ͜ʖ ☭)", "( ˘ ³˘)♥",
  "(´・ω・`)", "(╥﹏╥)", "ヽ(`Д´)ﾉ", "(╬ Ò﹏Ó)", "(ﾉಥ益ಥ）ﾉ",
  "(っ °Д °;)っ", "┻━┻ ︵ヽ(`Д´)ﾉ︵﻿ ┻━┻", "(ಥ﹏ಥ)", "(T_T)", "( •̀ ω •́ )",
  "(☞ﾟヮﾟ)☞", "(•_•) ( •_•)>⌐■-■", "༼ つ ◕_◕ ༽つ", "(• ε •)", "( ͠° ͟ʖ ͡°)",
  "ᕕ( ᐛ )ᕗ", "( ͡~ ͜ʖ ͡°)", "ლ(ಠ益ಠლ)", "(ง ͠° ͟ل͜ ͡°)ง", "(´･ω･`)",
  "ʕ•ᴥ•ʔ", "( ˘ ³˘)♥", "( ͡ຈ ͜ʖ ͡ຈ)", "ヽ༼ຈل͜ຈ༽ﾉ", "(☞ﾟ∀ﾟ)☞",
  "(*・ω・)ﾉ", "(/・ω・)/", "(´∀｀)♡", "(*/ω＼*)", "(๑•̀ㅂ•́)و✧",
];
const PNG_EMOJIS = ["smile", "heart", "fire", "sad", "lightning", "laugh", "cry", "cool", "angry", "think"];

const DAILY_NEWS =
  "Запуск системы титулов! Получай титулы за активность: от «Первопроходца» до «Легенды». Анон-чат теперь доступен! Общайся анонимно в реальном времени.";

const P = {
  plus: <path d="M12 5v14M5 12h14" />,
  news: <><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" /><path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z" /></>,
  mail: <><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></>,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  attach: <><rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></>,
  smile: <><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" x2="9.01" y1="9" y2="9" /><line x1="15" x2="15.01" y1="9" y2="9" /></>,
  up: <path d="m18 15-6-6-6 6" />,
  warn: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  share: <><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></>,
  reply: <path d="M9 17 4 12l5-5M20 18v-2a4 4 0 0 0-4-4H4" />,
  file: <><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></>,
  play: <polygon points="6 3 20 12 6 21 6 3" />,
  pause: <><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>,
  vol: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" /></>,
  mute: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="22" y1="9" x2="16" y2="15" /><line x1="16" y1="9" x2="22" y2="15" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /><line x1="4" y1="4" x2="20" y2="20" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
  dots: <><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/></>,
  grid: <><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/></>,
  book: <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>,
  trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></>,
  chat: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  key: <><circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" /></>,
};

function I({ d, className = "w-4 h-4", fill = false }: { d: React.ReactNode; className?: string; fill?: boolean }) {
  return (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>{d}</svg>);
}

function AudioPlayer({ url }: { url: string }) {
  const aRef = useRef<HTMLAudioElement>(null); const barRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false); const [t, setT] = useState(0); const [dur, setDur] = useState(0); const [vol, setVol] = useState(0.8); const [muted, setMuted] = useState(false);
  useEffect(() => {
    const a = aRef.current; if (!a) return;
    const onT = () => setT(a.currentTime); const onM = () => setDur(a.duration || 0); const onE = () => setPlaying(false);
    a.addEventListener("timeupdate", onT); a.addEventListener("loadedmetadata", onM); a.addEventListener("durationchange", onM); a.addEventListener("ended", onE); a.volume = vol;
    return () => { a.removeEventListener("timeupdate", onT); a.removeEventListener("loadedmetadata", onM); a.removeEventListener("durationchange", onM); a.removeEventListener("ended", onE); };
  }, []);
  const toggle = () => { const a = aRef.current; if (!a) return; if (a.paused) { a.play(); setPlaying(true); } else { a.pause(); setPlaying(false); } };
  const seek = (e: React.MouseEvent) => { const a = aRef.current, bar = barRef.current; if (!a || !bar || !dur) return; const r = bar.getBoundingClientRect(); a.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * dur; setT(a.currentTime); };
  const setV = (v: number) => { setVol(v); setMuted(v === 0); if (aRef.current) { aRef.current.volume = v; aRef.current.muted = v === 0; } };
  const pct = dur ? (t / dur) * 100 : 0;
  const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
  const name = decodeURIComponent((url.split("/").pop() || "Аудио").replace(/\.[^.]+$/, ""));
  return (
    <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16232a] p-3 flex items-center gap-3">
      <audio ref={aRef} src={url} preload="metadata" />
      <style>{`@keyframes yeq{0%,100%{height:25%}50%{height:100%}}`}</style>
      <button onClick={toggle} aria-label={playing ? "Пауза" : "Играть"} className="shrink-0 w-11 h-11 rounded-full bg-blue-600 hover:bg-blue-500 active:scale-95 text-white flex items-center justify-center transition"><I d={playing ? P.pause : P.play} className="w-5 h-5" fill /></button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5"><span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{name}</span>
          <span className="flex items-end gap-[2px] h-3 shrink-0" aria-hidden>{[0, 1, 2, 3].map((i) => (<span key={i} className="w-[3px] rounded-full bg-blue-500" style={playing ? { animation: `yeq 0.9s ease-in-out ${i * 0.15}s infinite`, height: "100%" } : { height: "25%", opacity: 0.4 }} />))}</span>
        </div>
        <div ref={barRef} onClick={seek} className="relative h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 cursor-pointer group"><div className="absolute inset-y-0 left-0 rounded-full bg-blue-600" style={{ width: `${pct}%` }} /><div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-600 shadow opacity-0 group-hover:opacity-100 transition" style={{ left: `calc(${pct}% - 6px)` }} /></div>
        <div className="flex items-center justify-between mt-1"><span className="text-[10px] tabular-nums text-slate-400">{fmt(t)} / {fmt(dur)}</span>
          <div className="flex items-center gap-1.5"><button onClick={() => { const n = !muted; setMuted(n); if (aRef.current) aRef.current.muted = n; }} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Звук"><I d={muted || vol === 0 ? P.mute : P.vol} className="w-4 h-4" /></button><input type="range" min={0} max={1} step={0.05} value={muted ? 0 : vol} onChange={(e) => setV(parseFloat(e.target.value))} className="yurta-range w-16" aria-label="Громкость" /></div>
        </div>
      </div>
    </div>
  );
}

function TitleBadges({ titles }: { titles: Array<{ id: number; name: string; rarity: string; description: string }> }) {
  if (!titles || titles.length === 0) return null;
  const styles: Record<string, string> = {
    common: "bg-gray-100 dark:bg-gray-900/60 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-700",
    rare: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-700",
    epic: "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-300 dark:border-purple-700",
    legendary: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700",
  };
  return (
    <span className="inline-flex flex-wrap gap-1 ml-1 align-middle">
      {titles.slice(0, 3).map((t) => (
        <span
          key={t.id}
          title={t.description}
          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wide ${styles[t.rarity] || styles.common}`}
        >
          <I d={P.star} className="w-2.5 h-2.5" />
          {t.name}
        </span>
      ))}
    </span>
  );
}

export default function BoardPage({ params }: { params: { slug: string } }) {
  const currentBoard = boardBySlug(params.slug);

  const [posts, setPosts] = useState<any[]>([]);
  const [nickname, setNickname] = useState(""); const [content, setContent] = useState(""); const [file, setFile] = useState<File | null>(null); const [isSpoiler, setIsSpoiler] = useState(false);
  const [loading, setLoading] = useState(false); const [isFetching, setIsFetching] = useState(true); const [replyTo, setReplyTo] = useState<any>(null);
  const [cooldown, setCooldown] = useState(false); const [searchQuery, setSearchQuery] = useState(""); const [activeTab, setActiveTab] = useState<"board" | "catalog">("board");
  const [showEmojis, setShowEmojis] = useState(false); const [emojiTab, setEmojiTab] = useState<"text" | "png">("png");
  const [isDark, setIsDark] = useState(false); const [showScrollTop, setShowScrollTop] = useState(false); const [isNewsOpen, setIsNewsOpen] = useState(false);
  const [mobileBoards, setMobileBoards] = useState(false); const [menuOpen, setMenuOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [captchaReady, setCaptchaReady] = useState(false); const [captchaToken, setCaptchaToken] = useState<string | null>(null); const captchaTokenRef = useRef<string | null>(null); const turnstileRef = useRef<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState<number | false>(false);
  const [newTitles, setNewTitles] = useState<Array<{ name: string; rarity: string; color: string }> | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [titleStatus, setTitleStatus] = useState<string | null>(null);

  const [titlePassword, setTitlePassword] = useState("");
  const [applyingPassword, setApplyingPassword] = useState(false);
  const [activeTitles, setActiveTitles] = useState<any[]>([]);
  const [allOwnedTitles, setAllOwnedTitles] = useState<any[]>([]);

  const formRef = useRef<HTMLDivElement>(null); const menuRef = useRef<HTMLDivElement>(null); const textareaRef = useRef<HTMLTextAreaElement>(null);
  const achievementAudio = useRef<HTMLAudioElement | null>(null);

  const setToken = (token: string | null) => { captchaTokenRef.current = token; setCaptchaToken(token); };

  const authFetch = async (url: string, body: any = {}) => {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error("Нет сессии");
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${session.access_token}` },
      body: JSON.stringify(body),
    });
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") { document.documentElement.classList.add("dark"); setIsDark(true); } else if (savedTheme === "light") { document.documentElement.classList.remove("dark"); setIsDark(false); }
    checkUser();
    fetchPosts();
    fetchCounts();
    achievementAudio.current = new Audio("/achievement.mp3");
    const onScroll = () => setShowScrollTop(window.scrollY > 500);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [params.slug]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false); };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const checkUser = async () => {
    const supabase = getSupabase();
    let { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      const { data } = await supabase.auth.signInAnonymously();
      session = data.session;
    }
    if (session) {
      setUserId(session.user.id);
      const { data: owned } = await supabase
        .from("user_titles")
        .select("title_id, is_active, titles(*)")
        .eq("user_id", session.user.id);
      const ownedList = (owned || []).map((o: any) => ({ ...o.titles, is_active: o.is_active })).filter((t: any) => t.id);
      setAllOwnedTitles(ownedList);
      setActiveTitles(ownedList.filter((t: any) => t.is_active));
    }
  };

  // Кэшированный fetchCounts — вызывается раз в 5 минут
  const fetchCounts = async () => {
    const data = await cachedFetch("posts", "board_slug");
    if (data) { const obj: Record<string, number> = {}; data.forEach((p: any) => { obj[p.board_slug] = (obj[p.board_slug] || 0) + 1; }); setCounts(obj); }
  };

  const toggleTheme = () => { if (isDark) { document.documentElement.classList.remove("dark"); localStorage.setItem("theme", "light"); setIsDark(false); } else { document.documentElement.classList.add("dark"); localStorage.setItem("theme", "dark"); setIsDark(true); } };

  // Пагинация: грузим только последние 20 тредов
  const fetchPosts = async () => {
    setIsFetching(true);
    const supabase = getSupabase();
    const { data } = await supabase
      .from("posts")
      .select("*")
      .eq("board_slug", params.slug)
      .order("bumped_at", { ascending: false })
      .limit(20); // Пагинация: только 20 последних тредов
    if (data) setPosts(data);
    setIsFetching(false);
  };

  const applyPassword = async () => {
    if (!titlePassword.trim()) {
      setTitleStatus("Введи пароль");
      setTimeout(() => setTitleStatus(null), 2000);
      return;
    }
    setApplyingPassword(true);
    setTitleStatus("Применение...");
    try {
      const res = await authFetch("/api/apply-password", { password: titlePassword.trim() });
      const result = await res.json();
      if (res.ok) {
        setTitleStatus("✓ Титулы активированы!");
        setActiveTitles(result.activeTitles || []);
        setTitlePassword("");
        const supabase = getSupabase();
        const { data: owned } = await supabase
          .from("user_titles")
          .select("title_id, is_active, titles(*)")
          .eq("user_id", userId);
        const ownedList = (owned || []).map((o: any) => ({ ...o.titles, is_active: o.is_active })).filter((t: any) => t.id);
        setAllOwnedTitles(ownedList);
        setActiveTitles(ownedList.filter((t: any) => t.is_active));
      } else {
        setTitleStatus(result.error || "Неверный пароль");
      }
    } catch (e: any) {
      setTitleStatus(e?.message || "Ошибка");
    } finally {
      setApplyingPassword(false);
      setTimeout(() => setTitleStatus(null), 3000);
    }
  };

  const toggleTitleActive = async (titleId: number) => {
    const supabase = getSupabase();
    const title = allOwnedTitles.find(t => t.id === titleId);
    if (!title) return;
    const newActive = !title.is_active;
    const activeCount = allOwnedTitles.filter(t => t.is_active).length;
    if (newActive && activeCount >= 3) {
      setTitleStatus("Максимум 3 активных титула");
      setTimeout(() => setTitleStatus(null), 2000);
      return;
    }
    await supabase.from("user_titles").update({ is_active: newActive }).eq("user_id", userId).eq("title_id", titleId);
    const { data: owned } = await supabase
      .from("user_titles")
      .select("title_id, is_active, titles(*)")
      .eq("user_id", userId);
    const ownedList = (owned || []).map((o: any) => ({ ...o.titles, is_active: o.is_active })).filter((t: any) => t.id);
    setAllOwnedTitles(ownedList);
    setActiveTitles(ownedList.filter((t: any) => t.is_active));
  };

  const checkTitles = async () => {
    try {
      const res = await authFetch("/api/check-titles", {});
      if (!res.ok) return;
      const result = await res.json();
      if (result.titles && result.titles.length > 0) {
        setNewTitles(result.titles);
        if (achievementAudio.current) achievementAudio.current.play().catch(() => {});
      }
    } catch (e) { console.warn("Title check failed:", e); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setErrorMsg(null);
    if (!content.trim() && !file) return setErrorMsg("Напиши текст или прикрепи файл");
    if (cooldown) return setErrorMsg("Подождите 30 секунд!");
    const token = captchaTokenRef.current;
    if (!token) { setErrorMsg("Пройдите капчу."); setFormOpen(true); return; }

    setLoading(true);
    const supabase = getSupabase();

    let fileUrl: string | null = null;
    if (file) {
      const isVideo = file.type.startsWith("video/"); const isImage = file.type.startsWith("image/"); const isAudio = file.type.startsWith("audio/");
      const maxSize = isVideo ? 10 * 1024 * 1024 : isImage ? 5 * 1024 * 1024 : isAudio ? 15 * 1024 * 1024 : 10 * 1024 * 1024;
      if (file.size > maxSize) { setErrorMsg(`Файл слишком большой. Максимум: ${isVideo ? "10" : isImage ? "5" : isAudio ? "15" : "10"} МБ.`); setLoading(false); return; }
      let fileToUpload = file;
      if (isImage) fileToUpload = await compressImage(file, 800, 0.7); // Уменьшено с 1200 до 800, качество с 0.85 до 0.7
      const ext = file.name.substring(file.name.lastIndexOf("."));
      const safeFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${ext}`;
      const { error: uploadError } = await supabase.storage.from("images").upload(safeFileName, fileToUpload, { upsert: false });
      if (uploadError) { setErrorMsg("Ошибка загрузки файла: " + uploadError.message); setLoading(false); return; }
      const { data: urlData } = supabase.storage.from("images").getPublicUrl(safeFileName); fileUrl = urlData.publicUrl;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (session?.access_token) headers["Authorization"] = `Bearer ${session.access_token}`;

      const response = await fetch("/api/create-post", { method: "POST", headers, body: JSON.stringify({ board_slug: params.slug, nickname: nickname.trim() || null, content: content.trim() || null, image_url: fileUrl, parent_id: replyTo ? replyTo.id : null, is_spoiler: isSpoiler, captchaToken: token }) });
      const result = await response.json();

      if (!response.ok || result.error) {
        const codes = Array.isArray(result.codes) && result.codes.length ? ` (${result.codes.join(", ")})` : "";
        setErrorMsg((result.error || "Ошибка отправки") + codes); setLoading(false); setToken(null); if (turnstileRef.current) turnstileRef.current.reset(); return;
      }
      if (result.sessionToken) { await supabase.auth.setSession({ access_token: result.sessionToken, refresh_token: "" }); }
      if (replyTo) {
        const parentPost = posts.find((p: any) => p.id === replyTo.id); let rootId = replyTo.id;
        if (parentPost && parentPost.parent_id) rootId = parentPost.parent_id;
        await supabase.from("posts").update({ bumped_at: new Date().toISOString() }).eq("id", rootId);
      }
      setContent(""); setFile(null); setReplyTo(null); setIsSpoiler(false); setFormOpen(false);
      clearCache(); // Очищаем кэш после создания поста
      await fetchPosts(); setCooldown(true); setTimeout(() => setCooldown(false), 30000);
      setToken(null); if (turnstileRef.current) turnstileRef.current.reset();
      await checkUser();
      await checkTitles();
    } catch (err: any) { setErrorMsg("Сетевая ошибка: " + (err?.message || err)); } finally { setLoading(false); }
  };

  // Оптимизированное сжатие: 800px, качество 0.7
  const compressImage = (f: File, maxWidth = 800, quality = 0.7): Promise<File> => new Promise((resolve) => {
    const reader = new FileReader(); reader.readAsDataURL(f);
    reader.onload = (ev) => { const img = new Image(); img.src = ev.target?.result as string; img.onload = () => {
      const canvas = document.createElement("canvas"); const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale; canvas.height = img.height * scale; canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => { if (blob) { const ext = blob.type === "image/webp" ? ".webp" : ".jpg"; resolve(new File([blob], `image${ext}`, { type: blob.type })); } }, "image/webp", quality);
    }; };
  });

  const handleShare = (post: any) => {
    const text = post.content || "";
    const truncatedText = text.length > 300 ? text.substring(0, 300) + "..." : text;
    const author = post.nickname || "Аноним";
    const board = post.board_slug;
    const date = new Date(post.created_at).toLocaleDateString("ru-RU");
    const url = `https://y-u-r-t-a.ru/board/${board}/${post.id}`;
    const shareText = `💬 ${truncatedText}\n\n👤 ${author} | 📁 /${board}/ | 📅 ${date}\n\n🔗 Читать полностью: ${url}`;
    navigator.clipboard.writeText(shareText).then(() => { setCopied(post.id); setTimeout(() => setCopied(false), 2000); });
  };

  const handleReplyClick = (id: number) => {
    setReplyTo({ id }); setActiveTab("board"); setFormOpen(true);
    setContent((prev) => `>>${id}\n${prev.replace(/^>>\d+\n/, "")}`);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };
  const scrollToPost = (id: number) => {
    setActiveTab("board");
    setTimeout(() => { const el = document.getElementById(`post-${id}`); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("ring-2", "ring-blue-500", "bg-blue-500/10"); setTimeout(() => el.classList.remove("ring-2", "ring-blue-500", "bg-blue-500/10"), 2000); } }, 100);
  };

  const insertEmoji = (emoji: string, isPng = false) => {
    const text = isPng ? ` :${emoji}: ` : ` ${emoji} `;
    const ta = textareaRef.current;
    if (ta) { const s = ta.selectionStart, e = ta.selectionEnd; setContent(content.substring(0, s) + text + content.substring(e)); setTimeout(() => { ta.focus(); ta.setSelectionRange(s + text.length, s + text.length); }, 0); }
    else setContent((p) => p + text);
  };

  const renderContent = (text: string) => {
    if (!text) return null;
    let f = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    f = f.replace(/&gt;&gt;(\d+)/g, (_m, id) => `<a href="/board/${params.slug}/${id}" class="text-blue-700 dark:text-blue-400 hover:underline font-bold">>>${id}</a>`);
    PNG_EMOJIS.forEach((n) => { f = f.split(`:${n}:`).join(`<img src="/emojis/${n}.png" alt="${n}" class="inline-block w-6 h-6 mx-1 align-text-bottom dark:brightness-0 dark:invert" onerror="this.style.display='none'" />`); });
    TEXT_EMOJIS.forEach((e) => { const safe = e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); f = f.replace(new RegExp(safe, "g"), `<span style="color:#2563eb;font-weight:bold;">${e}</span>`); });
    f = f.replace(/\n/g, "<br/>");
    return <div dangerouslySetInnerHTML={{ __html: f }} />;
  };

  const PostMedia = ({ url, isSpoiler: sp }: { url: string; isSpoiler?: boolean }) => {
    const [revealed, setRevealed] = useState(!sp);
    if (!url) return null;
    if (sp && !revealed) return (
      <button onClick={() => setRevealed(true)} className="mt-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 flex flex-col items-center justify-center gap-1 h-32 w-full max-w-[220px] hover:bg-slate-200 dark:hover:bg-slate-700 transition">
        <I d={P.eye} className="w-6 h-6" /><span className="text-sm font-bold">СПОЙЛЕР</span><span className="text-xs">Нажмите, чтобы открыть</span>
      </button>
    );
    if (/\.(mp4|webm|mov)$/i.test(url)) return <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-black"><video src={url} controls className="w-full h-auto max-h-[420px] object-contain" /></div>;
    if (/\.(mp3|wav|ogg|m4a)$/i.test(url)) return <AudioPlayer url={url} />;
    if (/\.(jpg|jpeg|png|gif|webp)/i.test(url)) return <div className="mt-3"><img src={url} alt="" loading="lazy" className="max-w-full h-auto max-h-[420px] rounded-lg border border-slate-200 dark:border-slate-700 object-contain" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} /></div>;
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition">
        <span className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-md text-blue-600 dark:text-blue-400"><I d={P.file} className="w-5 h-5" /></span>
        <span className="flex-1 min-w-0"><span className="block text-sm font-bold text-slate-800 dark:text-white truncate">{url.split("/").pop() || "Прикреплённый файл"}</span><span className="block text-xs text-slate-500">Нажмите, чтобы скачать</span></span>
      </a>
    );
  };

  const getReplies = (threadId: number) => {
    const direct = posts.filter((p: any) => p.parent_id === threadId); let all = [...direct]; let last = 0;
    while (last !== all.length) { last = all.length; const ids = all.map((r: any) => r.id); const nested = posts.filter((p: any) => p.parent_id && ids.includes(p.parent_id) && !all.find((a: any) => a.id === p.id)); all = [...all, ...nested]; }
    return all.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  };

  const threads = posts.filter((p: any) => !p.parent_id);
  const filteredThreads = threads.filter((t: any) => {
    if (searchQuery) { const q = searchQuery.toLowerCase(); return (t.content || "").toLowerCase().includes(q) || (t.nickname && t.nickname.toLowerCase().includes(q)); }
    return true;
  });

  const rarityColors = {
    common: "bg-gray-100 dark:bg-gray-900/60 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-700",
    rare: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-700",
    epic: "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-300 dark:border-purple-700",
    legendary: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700",
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#0b141a] text-slate-900 dark:text-slate-100 pb-24 font-sans relative">
      {newTitles && <TitleToast titles={newTitles} onClose={() => setNewTitles(null)} />}

      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
          <a href="/" className="shrink-0"><img src="/logo.png" alt="Logo" style={{ height: "34px", width: "auto" }} className="dark:brightness-0 dark:invert" /></a>
          <div className="flex items-center gap-2">
            <button onClick={() => setMobileBoards(true)} className="lg:hidden flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-2 rounded-lg transition" aria-label="Разделы"><I d={P.grid} className="w-5 h-5" /><span className="hidden sm:inline">Разделы</span></button>
            <button onClick={() => setIsNewsOpen(!isNewsOpen)} className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg"><I d={P.news} className="w-4 h-4" />Новость дня</button>
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition" aria-label="Ещё"><I d={menuOpen ? P.close : P.dots} className="w-5 h-5" /></button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a282d] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-2 z-50 flex flex-col gap-1">
                  <a href="/" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.news} className="w-4 h-4" />Лента</a>
                  <a href="/chat" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.chat} className="w-4 h-4" />Анон-чат</a>
                  <a href="/titles" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.trophy} className="w-4 h-4" />Титулы</a>
                  <a href="/rules" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.book} className="w-4 h-4" />Правила Юрты</a>
                  <a href="/guide" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.info} className="w-4 h-4" />Как пользоваться?</a>
                  <button onClick={() => { setIsNewsOpen(!isNewsOpen); setMenuOpen(false); }} className="md:hidden flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left"><I d={P.news} className="w-4 h-4" />Новость дня</button>
                  <a href="mailto:officialyurta@gmail.com" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.mail} className="w-4 h-4" />Написать админу</a>
                  <button onClick={() => { toggleTheme(); setMenuOpen(false); }} className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left"><I d={isDark ? P.sun : P.moon} className="w-4 h-4" />{isDark ? "Светлая тема" : "Тёмная тема"}</button>
                </div>
              )}
            </div>
          </div>
        </div>
        {isNewsOpen && (
          <div className="bg-blue-50 dark:bg-[#121d21] border-t border-blue-200 dark:border-slate-800 px-4 py-3">
            <div className="max-w-7xl mx-auto"><h3 className="font-bold text-blue-800 dark:text-blue-400 mb-1">ОБНОВЛЕНИЕ</h3><p className="text-slate-700 dark:text-slate-300 text-sm">{DAILY_NEWS}</p></div>
          </div>
        )}
      </header>

      {mobileBoards && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileBoards(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] bg-white dark:bg-[#1a282d] rounded-t-2xl shadow-2xl flex flex-col animate-slide-up">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800"><span className="font-bold">Разделы</span><button onClick={() => setMobileBoards(false)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.close} className="w-5 h-5" /></button></div>
            <div className="overflow-y-auto p-3 pb-24 yurta-scroll"><Sidebar counts={counts} /></div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-5 grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] gap-5">
        <aside className="hidden lg:block self-start sticky top-[68px] max-h-[calc(100vh-80px)] overflow-y-auto yurta-scroll"><Sidebar counts={counts} /></aside>

        <section className="min-w-0">
          <div className="mb-5">
            <h1 className="text-2xl sm:text-3xl font-bold uppercase">/{params.slug}/</h1>
            <h2 className="text-lg font-bold text-blue-800 dark:text-blue-400">{currentBoard.name}</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">{currentBoard.desc}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-5 bg-white dark:bg-[#1a282d] p-2 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex gap-2 w-full sm:w-auto">
              <button onClick={() => setActiveTab("board")} className={`flex-1 sm:flex-none px-4 py-2 text-sm font-bold rounded-lg transition ${activeTab === "board" ? "bg-blue-100 dark:bg-slate-800 text-blue-800 dark:text-blue-300" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>Доска</button>
              <button onClick={() => setActiveTab("catalog")} className={`flex-1 sm:flex-none px-4 py-2 text-sm font-bold rounded-lg transition ${activeTab === "catalog" ? "bg-blue-100 dark:bg-slate-800 text-blue-800 dark:text-blue-300" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>Каталог</button>
            </div>
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"><I d={P.search} className="w-4 h-4" /></span>
              <input type="text" placeholder="Поиск..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full border border-slate-300 dark:border-slate-700 bg-transparent rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
            </div>
          </div>

          <div ref={formRef} className="mb-5">
            {!formOpen ? (
              <button onClick={() => setFormOpen(true)} className="w-full flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-600 text-white px-4 py-3 rounded-xl font-bold transition">
                <I d={P.plus} className="w-5 h-5" />{replyTo ? `Ответить в пост №${replyTo.id}` : "Создать новый тред"}
              </button>
            ) : (
              <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-800">
                  <h2 className="text-base font-bold">{replyTo ? `Ответ на пост №${replyTo.id}` : "Создать новый тред"}</h2>
                  <button onClick={() => { setFormOpen(false); setReplyTo(null); }} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"><I d={P.close} className="w-5 h-5" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-4 sm:p-5 flex flex-col gap-3">
                  <button type="button" onClick={() => setShowEmojis(!showEmojis)} className="self-start flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 font-medium bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 px-3 py-1.5 rounded border border-slate-200 dark:border-slate-700">
                    <I d={P.smile} className="w-4 h-4" />{showEmojis ? "Скрыть смайлы" : "Показать смайлы"}
                  </button>
                  {showEmojis && (
                    <div className="bg-slate-50 dark:bg-[#121d21] rounded border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <div className="flex border-b border-slate-200 dark:border-slate-700">
                        <button type="button" onClick={() => setEmojiTab("png")} className={`flex-1 py-2 text-xs font-bold ${emojiTab === "png" ? "bg-white dark:bg-slate-800 text-blue-600" : "text-slate-500"}`}>Картинки</button>
                        <button type="button" onClick={() => setEmojiTab("text")} className={`flex-1 py-2 text-xs font-bold ${emojiTab === "text" ? "bg-white dark:bg-slate-800 text-blue-600" : "text-slate-500"}`}>Текстовые</button>
                      </div>
                      <div className="p-3">
                        {emojiTab === "png" ? (
                          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">{PNG_EMOJIS.map((n) => (<button key={n} type="button" onClick={() => insertEmoji(n, true)} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded transition"><img src={`/emojis/${n}.png`} alt={n} className="w-6 h-6 mx-auto opacity-80 dark:brightness-0 dark:invert" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} /></button>))}</div>
                        ) : (
                          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1 max-h-48 overflow-y-auto">{TEXT_EMOJIS.map((e) => (<button key={e} type="button" onClick={() => insertEmoji(e, false)} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-700 px-1 py-2 rounded font-mono flex items-center justify-center break-all transition">{e}</button>))}</div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input type="text" placeholder="Твой ник (необязательно)" value={nickname} onChange={(e) => setNickname(e.target.value)} className="flex-1 border border-slate-300 dark:border-slate-700 bg-transparent rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
                  </div>

                  <div className="bg-slate-50 dark:bg-[#121d21] rounded-lg border border-slate-200 dark:border-slate-700 p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <I d={P.key} className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Титулы для этого поста</span>
                    </div>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={titlePassword}
                        onChange={(e) => setTitlePassword(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyPassword(); } }}
                        placeholder="Вставь пароль титулов..."
                        className="flex-1 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={applyPassword}
                        disabled={applyingPassword || !titlePassword.trim()}
                        className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-slate-400 text-white rounded-lg font-bold text-sm transition"
                      >
                        {applyingPassword ? "..." : "Применить"}
                      </button>
                    </div>
                    {titleStatus && (
                      <div className={`text-xs px-2 py-1 rounded ${titleStatus.startsWith("✓") ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400" : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"}`}>
                        {titleStatus}
                      </div>
                    )}
                    {activeTitles.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {activeTitles.map((t: any) => (
                          <span
                            key={t.id}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-xs font-bold ${rarityColors[t.rarity] || rarityColors.common}`}
                          >
                            <I d={P.star} className="w-3 h-3" />
                            {t.name}
                          </span>
                        ))}
                      </div>
                    )}
                    {allOwnedTitles.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mb-1">Управление (макс 3 активных):</p>
                        <div className="flex flex-wrap gap-1">
                          {allOwnedTitles.map((t: any) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => toggleTitleActive(t.id)}
                              className={`px-2 py-1 rounded border text-[10px] font-bold transition ${
                                t.is_active
                                  ? "bg-green-600 text-white border-green-700"
                                  : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-600"
                              }`}
                            >
                              {t.is_active ? "✓ " : ""}{t.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <textarea ref={textareaRef} placeholder="Текст сообщения (необязательно, если есть файл)..." value={content} onChange={(e) => setContent(e.target.value)} rows={4} className="border border-slate-300 dark:border-slate-700 bg-transparent rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none font-mono" />

                  <div className="flex flex-wrap items-center gap-4">
                    <label className="cursor-pointer text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <I d={P.attach} className="w-4 h-4" /><span className="truncate max-w-[180px]">{file ? file.name : "Прикрепить файл"}</span>
                      <input type="file" accept="image/*,video/*,audio/*,application/pdf,.doc,.docx,.zip,.rar" onChange={(e) => setFile(e.target.files?.[0] || null)} className="hidden" />
                    </label>
                    {file && (<label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer"><input type="checkbox" checked={isSpoiler} onChange={(e) => setIsSpoiler(e.target.checked)} className="w-4 h-4 accent-blue-600" /> Спойлер</label>)}
                  </div>

                  {!captchaReady ? (
                    <button type="button" onClick={() => setCaptchaReady(true)} className="self-center flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
                      <I d={P.shield} className="w-4 h-4" /> Я не робот
                    </button>
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <Turnstile ref={turnstileRef} siteKey="0x4AAAAAAF9rxOxsJCAeQlCH" options={{ theme: isDark ? "dark" : "light", language: "ru" }} onSuccess={(token) => setToken(token)} onError={() => { setToken(null); setErrorMsg("Капча не загрузилась. Обновите страницу."); }} />
                      <span className={`flex items-center gap-1 text-[11px] ${captchaToken ? "text-green-600" : "text-slate-400"}`}>{captchaToken ? <><I d={P.check} className="w-3 h-3" /> капча готова</> : "ожидание капчи…"}</span>
                    </div>
                  )}

                  {errorMsg && <div className="p-3 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-400 rounded-md text-sm">ОШИБКА: {errorMsg}</div>}
                  <div className="flex justify-end gap-2 mt-1">
                    <button type="button" onClick={() => { setFormOpen(false); setReplyTo(null); }} className="font-bold py-2 px-4 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Отмена</button>
                    <button type="submit" disabled={loading || cooldown} className={`font-bold py-2 px-6 rounded-lg transition ${cooldown ? "bg-slate-400 text-white" : "bg-blue-700 hover:bg-blue-600 text-white"}`}>{loading ? "Отправка..." : cooldown ? "Ждите 30 сек..." : "Отправить"}</button>
                  </div>
                </form>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {isFetching ? (
              <div className="flex justify-center py-20"><div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
            ) : filteredThreads.length === 0 ? (
              <div className="text-center text-slate-500 py-10">Пусто...</div>
            ) : activeTab === "catalog" ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredThreads.map((thread: any) => {
                  const replies = getReplies(thread.id);
                  return (
                    <div key={thread.id} onClick={() => scrollToPost(thread.id)} className="group cursor-pointer bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 overflow-hidden flex flex-col">
                      <div className="aspect-square bg-slate-100 dark:bg-[#121d21] overflow-hidden">
                        {thread.image_url && !thread.is_spoiler ? <img src={thread.image_url} alt="" loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" /> : <div className="w-full h-full flex items-center justify-center text-slate-400"><I d={P.attach} className="w-6 h-6" /></div>}
                      </div>
                      <div className="p-2.5 flex flex-col justify-between flex-grow min-w-0">
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 break-words mb-1">{thread.content || ""}</p>
                        <div className="flex justify-between items-center text-[10px] text-slate-400"><span>№{thread.id}</span><span>{replies.length}</span></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              filteredThreads.map((thread: any) => {
                const replies = getReplies(thread.id);
                const threadTitles = thread.title_snapshot || [];
                return (
                  <div id={`post-${thread.id}`} key={thread.id} className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col scroll-mt-20">
                    <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`font-bold ${thread.nickname ? "text-blue-700 dark:text-blue-400" : "text-slate-500 dark:text-slate-400"}`}>{thread.nickname || "Аноним"}</span>
                        <TitleBadges titles={threadTitles} />
                        <span className="text-xs text-slate-400">{new Date(thread.created_at).toLocaleString("ru-RU")}</span>
                        <span className="text-xs text-slate-400 ml-auto">№{thread.id} · Ответов: {replies.length}</span>
                        <button onClick={() => handleShare(thread)} className="text-slate-400 hover:text-blue-500"><I d={copied === thread.id ? P.check : P.share} className="w-4 h-4" /></button>
                        <a href={`mailto:officialyurta@gmail.com?subject=Жалоба на пост №${thread.id}&body=Причина: `} className="text-slate-400 hover:text-red-500"><I d={P.warn} className="w-4 h-4" /></a>
                      </div>
                      <div className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{renderContent(thread.content)}</div>
                      <PostMedia url={thread.image_url} isSpoiler={thread.is_spoiler} />
                    </div>
                    {replies.length > 0 && (
                      <div className="bg-slate-50 dark:bg-[#121d21] flex flex-col">
                        {replies.map((reply: any) => {
                          const replyTitles = reply.title_snapshot || [];
                          return (
                            <div id={`post-${reply.id}`} key={reply.id} className="p-4 border-t border-slate-100 dark:border-slate-800 ml-4 border-l-2 border-l-blue-300 dark:border-l-blue-900 scroll-mt-20">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className={`font-bold text-sm ${reply.nickname ? "text-blue-700 dark:text-blue-400" : "text-slate-500 dark:text-slate-400"}`}>{reply.nickname || "Аноним"}</span>
                                <TitleBadges titles={replyTitles} />
                                <span className="text-xs text-slate-400">{new Date(reply.created_at).toLocaleString("ru-RU")}</span>
                                <span className="text-xs text-slate-400 ml-auto">№{reply.id}</span>
                              </div>
                              <div className="text-slate-800 dark:text-slate-200 text-sm whitespace-pre-wrap">{renderContent(reply.content)}</div>
                              <PostMedia url={reply.image_url} isSpoiler={reply.is_spoiler} />
                              <div className="mt-2 flex justify-end"><button onClick={() => handleReplyClick(reply.id)} className="text-xs text-slate-400 hover:text-blue-500">Ответить</button></div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    <div className="p-3 bg-white dark:bg-[#1a282d] border-t border-slate-100 dark:border-slate-800">
                      <button onClick={() => handleReplyClick(thread.id)} className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-400 hover:underline font-medium"><I d={P.reply} className="w-4 h-4" />Ответить в тред</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {showScrollTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="fixed bottom-6 right-6 p-3 bg-blue-700 hover:bg-blue-600 text-white rounded-full shadow-lg transition z-50"><I d={P.up} className="w-5 h-5" /></button>
      )}

      <style>{`@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}.animate-slide-up{animation:slideUp .25s ease-out}`}</style>
    </main>
  );
}
