"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";
import { Turnstile } from "@marsidev/react-turnstile";

type Board = { name: string; slug: string; desc: string; group: "global" | "yugu" };

const BOARDS: Board[] = [
  { name: "Общая беседа", slug: "general", desc: "Без определённой тематики", group: "global" },
  { name: "Бред", slug: "flood", desc: "Минимум цензуры", group: "global" },
  { name: "Геймдев", slug: "gamedev", desc: "Разработка игр, питчи, фидбек", group: "global" },
  { name: "Ретро", slug: "retro", desc: "Старые игры, эмуляция, пиксель-арт", group: "global" },
  { name: "Визуальные новеллы", slug: "vn", desc: "VN, доджо, визуальные романы", group: "global" },
  { name: "Музыка", slug: "music", desc: "Треки, альбомы, нишевые жанры", group: "global" },
  { name: "Арт", slug: "art", desc: "Рисование, скетчи, коллабы", group: "global" },
  { name: "Книги", slug: "books", desc: "Что читаем и что перечитываем", group: "global" },
  { name: "Кино", slug: "cinema", desc: "Фильмы, сериалы, разборы", group: "global" },
  { name: "Аниме", slug: "anime", desc: "Аниме и манга", group: "global" },
  { name: "Технологии", slug: "tech", desc: "Код, железо, софт", group: "global" },
  { name: "Признания", slug: "conf", desc: "Анонимные истории. Без осуждения", group: "global" },
  { name: "Гуманитарные науки", slug: "humanities", desc: "ВШ гуманитарных наук", group: "yugu" },
  { name: "Инженерная школа", slug: "engineering", desc: "ИШ цифровых технологий", group: "yugu" },
  { name: "Физкультура и спорт", slug: "sport", desc: "ВШ физкультуры и спорта", group: "yugu" },
  { name: "Экологическая школа", slug: "ecology", desc: "Высшая экологическая школа", group: "yugu" },
  { name: "Цифровая экономика", slug: "economy", desc: "ВШ цифровой экономики", group: "yugu" },
  { name: "Нефтяная школа", slug: "oil", desc: "Высшая нефтяная школа", group: "yugu" },
  { name: "Школа права", slug: "law", desc: "Высшая школа права", group: "yugu" },
  { name: "Политехническая школа", slug: "polytech", desc: "Политехническая школа", group: "yugu" },
];

const TEXT_EMOJIS = [
  "ಠ_ಠ", "( ͡° ͜ʖ ͡°)", ":3", "¯\\_(ツ)_/¯", "(╯°□°)╯︵ ┻━┻",
  "ヽ(´ー｀)┌", "＼(＾▽＾)／", "(⌐■_■)", "(☭ ͜ʖ ☭)", "( ˘ ³˘)♥",
  "(´・ω・`)", "(╥﹏╥)", "ヽ(`Д´)ﾉ", "(╬ Ò﹏Ó)", "(ﾉಥ益ಥ）ﾉ",
  "(っ °Д °;)っ", "┻━┻ ︵ヽ(`Д´)ﾉ︵﻿ ┻━┻", "(ಥ﹏ಥ)", "(T_T)", "( •̀ ω •́ )",
  "(☞ﾟヮﾟ)☞", "(•_•) ( •_•)>⌐■-■", "༼ つ ◕_◕ ༽つ", "(• ε •)", "( ͠° ͟ʖ ͡°)",
  "ᕕ( ᐛ )ᕗ", "( ͡~ ͜ʖ ͡°)", "ლ(ಠ益ಠლ)", "(ง ͠° ͟ل͜ ͡°)ง", "(´･ω･`)",
  "ʕ•ᴥ•ʔ", "( ˘ ³˘)♥", "( ͡ຈ ͜ʖ ͡ຈ)", "ヽ༼ຈل͜ຈ༽ﾉ", "(☞ﾟ∀ﾟ)☞",
  "(*・ω・)ﾉ", "(/・ω・)/", "(´∀｀)♡", "(*/ω＼*)", "(๑•̀ㅂ•́)و✧"
];

const PNG_EMOJIS = ["smile", "heart", "fire", "sad", "lightning", "laugh", "cry", "cool", "angry", "think"];

const Svg = {
  plus: <path d="M12 5v14M5 12h14" />,
  news: <><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z"/></>,
  mail: <><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m4.93-17.07 1.41 1.41M4.93 19.07l1.41-1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></>,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  burger: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  search: <><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></>,
  attach: <><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></>,
  smile: <><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></>,
  up: <path d="m18 15-6-6-6 6" />,
  warn: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
  share: <><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></>,
  reply: <path d="M9 17 4 12l5-5M20 18v-2a4 4 0 0 0-4-4H4" />,
  file: <><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></>,
  play: <polygon points="6 3 20 12 6 21 6 3" />,
  pause: <><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></>,
  vol: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/></>,
  mute: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/><line x1="4" y1="4" x2="20" y2="20"/></>,
  check: <path d="M20 6 9 17l-5-5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
};

function I({ d, className = "w-4 h-4", fill = false }: { d: React.ReactNode; className?: string; fill?: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {d}
    </svg>
  );
}

function AudioPlayer({ url }: { url: string }) {
  const aRef = useRef<HTMLAudioElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [vol, setVol] = useState(0.8);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const a = aRef.current; if (!a) return;
    const onT = () => setT(a.currentTime);
    const onM = () => setDur(a.duration || 0);
    const onE = () => setPlaying(false);
    a.addEventListener("timeupdate", onT);
    a.addEventListener("loadedmetadata", onM);
    a.addEventListener("durationchange", onM);
    a.addEventListener("ended", onE);
    a.volume = vol;
    return () => {
      a.removeEventListener("timeupdate", onT);
      a.removeEventListener("loadedmetadata", onM);
      a.removeEventListener("durationchange", onM);
      a.removeEventListener("ended", onE);
    };
  }, []);

  const toggle = () => {
    const a = aRef.current; if (!a) return;
    if (a.paused) { a.play(); setPlaying(true); } else { a.pause(); setPlaying(false); }
  };
  const seek = (e: React.MouseEvent) => {
    const a = aRef.current, bar = barRef.current;
    if (!a || !bar || !dur) return;
    const r = bar.getBoundingClientRect();
    a.currentTime = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * dur;
    setT(a.currentTime);
  };
  const setV = (v: number) => {
    setVol(v); setMuted(v === 0);
    if (aRef.current) { aRef.current.volume = v; aRef.current.muted = v === 0; }
  };
  const toggleMute = () => {
    const a = aRef.current; if (!a) return;
    const n = !muted; setMuted(n); a.muted = n;
  };

  const pct = dur ? (t / dur) * 100 : 0;
  const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
  const name = decodeURIComponent((url.split("/").pop() || "Аудио").replace(/\.[^.]+$/, ""));

  return (
    <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16232a] p-3 flex items-center gap-3">
      <audio ref={aRef} src={url} preload="metadata" />
      <style>{`@keyframes yeq{0%,100%{height:25%}50%{height:100%}}`}</style>
      <button onClick={toggle} aria-label={playing ? "Пауза" : "Играть"}
        className="shrink-0 w-11 h-11 rounded-full bg-blue-600 hover:bg-blue-500 active:scale-95 text-white flex items-center justify-center transition">
        <I d={playing ? Svg.pause : Svg.play} className="w-5 h-5" fill />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{name}</span>
          <span className="flex items-end gap-[2px] h-3 shrink-0" aria-hidden>
            {[0, 1, 2, 3].map(i => (
              <span key={i} className="w-[3px] rounded-full bg-blue-500"
                style={playing ? { animation: `yeq 0.9s ease-in-out ${i * 0.15}s infinite`, height: "100%" } : { height: "25%", opacity: 0.4 }} />
            ))}
          </span>
        </div>
        <div ref={barRef} onClick={seek} className="relative h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 cursor-pointer group">
          <div className="absolute inset-y-0 left-0 rounded-full bg-blue-600" style={{ width: `${pct}%` }} />
          <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-600 shadow opacity-0 group-hover:opacity-100 transition" style={{ left: `calc(${pct}% - 6px)` }} />
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[10px] tabular-nums text-slate-400">{fmt(t)} / {fmt(dur)}</span>
          <div className="flex items-center gap-1.5">
            <button onClick={toggleMute} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Звук">
              <I d={muted || vol === 0 ? Svg.mute : Svg.vol} className="w-4 h-4" />
            </button>
            <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : vol} onChange={e => setV(parseFloat(e.target.value))}
              className="w-16 accent-blue-600 cursor-pointer" aria-label="Громкость" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BoardPage({ params }: { params: { slug: string } }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [nickname, setNickname] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isSpoiler, setIsSpoiler] = useState(false);

  const [loading, setLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [replyTo, setReplyTo] = useState<any>(null);

  const [cooldown, setCooldown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"board" | "catalog">("board");
  const [showEmojis, setShowEmojis] = useState(false);
  const [emojiTab, setEmojiTab] = useState<"text" | "png">("png");
  const [isDark, setIsDark] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isNewsOpen, setIsNewsOpen] = useState(false);
  const [isMobileMenu, setIsMobileMenu] = useState(false);
  const [formOpen, setFormOpen] = useState(true);

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaTokenRef = useRef<string | null>(null);
  const turnstileRef = useRef<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const formRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentBoard = BOARDS.find(b => b.slug === params.slug) ||
    { name: params.slug, desc: `Беседа в разделе /${params.slug}/`, slug: params.slug, group: "global" as const };

  const setToken = (token: string | null) => { captchaTokenRef.current = token; setCaptchaToken(token); };

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else if (savedTheme === "light") { document.documentElement.classList.remove("dark"); setIsDark(false); }
    fetchPosts();
    const onScroll = () => setShowScrollTop(window.scrollY > 500);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [params.slug]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setIsCreateOpen(false);
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) setIsMobileMenu(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const toggleTheme = () => {
    if (isDark) { document.documentElement.classList.remove("dark"); localStorage.setItem("theme", "light"); setIsDark(false); }
    else { document.documentElement.classList.add("dark"); localStorage.setItem("theme", "dark"); setIsDark(true); }
  };

  const fetchPosts = async () => {
    setIsFetching(true);
    const supabase = getSupabase();
    const { data } = await supabase.from("posts").select("*").eq("board_slug", params.slug).order("bumped_at", { ascending: false });
    if (data) setPosts(data);
    setIsFetching(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!content.trim()) return;
    if (cooldown) return setErrorMsg("Подождите 30 секунд!");
    const token = captchaTokenRef.current;
    if (!token) {
      setErrorMsg("Капча ещё не готова. Подождите пару секунд после зелёной галочки.");
      if (turnstileRef.current) turnstileRef.current.reset();
      return;
    }

    setLoading(true);
    const supabase = getSupabase();
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) await supabase.auth.signInAnonymously({ options: { captchaToken: token } });
    } catch (err) { console.warn("Анонимная авторизация пропущена:", err); }

    let fileUrl: string | null = null;
    if (file) {
      const isVideo = file.type.startsWith("video/");
      const isImage = file.type.startsWith("image/");
      const isAudio = file.type.startsWith("audio/");
      const maxSize = isVideo ? 10 * 1024 * 1024 : isImage ? 5 * 1024 * 1024 : isAudio ? 15 * 1024 * 1024 : 10 * 1024 * 1024;
      if (file.size > maxSize) {
        setErrorMsg(`Файл слишком большой. Максимум: ${isVideo ? "10" : isImage ? "5" : isAudio ? "15" : "10"} МБ.`);
        setLoading(false); return;
      }
      let fileToUpload = file;
      if (isImage) fileToUpload = await compressImage(file);
      const ext = file.name.substring(file.name.lastIndexOf("."));
      const safeFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${ext}`;
      const { error: uploadError } = await supabase.storage.from("images").upload(safeFileName, fileToUpload, { upsert: false });
      if (uploadError) { setErrorMsg("Ошибка при загрузке файла: " + uploadError.message); setLoading(false); return; }
      const { data: urlData } = supabase.storage.from("images").getPublicUrl(safeFileName);
      fileUrl = urlData.publicUrl;
    }

    try {
      const response = await fetch("/api/create-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          board_slug: params.slug,
          nickname: nickname.trim() || null,
          content: content.trim(),
          image_url: fileUrl,
          parent_id: replyTo ? replyTo.id : null,
          is_spoiler: isSpoiler,
          captchaToken: token,
        }),
      });
      const result = await response.json();
      if (!response.ok || result.error) {
        const codes = Array.isArray(result.codes) && result.codes.length ? ` (${result.codes.join(", ")})` : "";
        setErrorMsg((result.error || "Ошибка отправки") + codes);
        setLoading(false); setToken(null);
        if (turnstileRef.current) turnstileRef.current.reset();
        return;
      }
      if (replyTo) {
        const parentPost = posts.find((p: any) => p.id === replyTo.id);
        let rootId = replyTo.id;
        if (parentPost && parentPost.parent_id) rootId = parentPost.parent_id;
        await supabase.from("posts").update({ bumped_at: new Date().toISOString() }).eq("id", rootId);
      }
      setContent(""); setFile(null); setReplyTo(null); setIsSpoiler(false);
      await fetchPosts();
      setCooldown(true); setTimeout(() => setCooldown(false), 30000);
      setToken(null);
      if (turnstileRef.current) turnstileRef.current.reset();
    } catch (err: any) {
      setErrorMsg("Сетевая ошибка: " + (err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  const compressImage = (f: File): Promise<File> => new Promise(resolve => {
    const reader = new FileReader();
    reader.readAsDataURL(f);
    reader.onload = ev => {
      const img = new Image();
      img.src = ev.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1200;
        const scale = Math.min(1, MAX_WIDTH / img.width);
        canvas.width = img.width * scale; canvas.height = img.height * scale;
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => {
          if (blob) {
            const ext = blob.type === "image/webp" ? ".webp" : ".jpg";
            resolve(new File([blob], `image${ext}`, { type: blob.type }));
          }
        }, "image/webp", 0.85);
      };
    };
  });

  const handleShare = (id: number) => {
    navigator.clipboard.writeText(`Читай темы на "Юрте"! https://y-u-r-t-a.ru/board/${params.slug}#post-${id}`).then(() => alert("Ссылка скопирована!"));
  };
  const handleReplyClick = (id: number) => {
    setReplyTo({ id }); setActiveTab("board"); setFormOpen(true);
    setContent(prev => `>>${id}\n${prev.replace(/^>>\d+\n/, "")}`);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };
  const scrollToPost = (id: number) => {
    setActiveTab("board");
    setTimeout(() => {
      const el = document.getElementById(`post-${id}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("ring-2", "ring-blue-500", "bg-blue-500/10");
        setTimeout(() => el.classList.remove("ring-2", "ring-blue-500", "bg-blue-500/10"), 2000);
      }
    }, 100);
  };

  const insertEmoji = (emoji: string, isPng = false) => {
    const text = isPng ? ` :${emoji}: ` : ` ${emoji} `;
    const ta = textareaRef.current;
    if (ta) {
      const s = ta.selectionStart, e = ta.selectionEnd;
      setContent(content.substring(0, s) + text + content.substring(e));
      setTimeout(() => { ta.focus(); ta.setSelectionRange(s + text.length, s + text.length); }, 0);
    } else setContent(p => p + text);
  };

  const renderContent = (text: string) => {
    let f = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    f = f.replace(/&gt;&gt;(\d+)/g, (_m, id) =>
      `<a href="#post-${id}" onclick="event.preventDefault(); const el=document.getElementById('post-${id}'); if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('ring-2','ring-blue-500','bg-blue-500/10');setTimeout(()=>el.classList.remove('ring-2','ring-blue-500','bg-blue-500/10'),2000);}" class="text-blue-700 dark:text-blue-400 hover:underline font-bold">>>${id}</a>`);
    PNG_EMOJIS.forEach(n => { f = f.split(`:${n}:`).join(`<img src="/emojis/${n}.png" alt="${n}" class="inline-block w-6 h-6 mx-1 align-text-bottom dark:brightness-0 dark:invert" onerror="this.style.display='none'" />`); });
    TEXT_EMOJIS.forEach(e => {
      const safe = e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      f = f.replace(new RegExp(safe, "g"), `<span style="color:#2563eb;font-weight:bold;">${e}</span>`);
    });
    f = f.replace(/\n/g, "<br/>");
    return <div dangerouslySetInnerHTML={{ __html: f }} />;
  };

  const PostMedia = ({ url, isSpoiler: sp }: { url: string; isSpoiler?: boolean }) => {
    const [revealed, setRevealed] = useState(!sp);
    if (!url) return null;
    if (sp && !revealed) {
      return (
        <button onClick={() => setRevealed(true)}
          className="mt-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 flex flex-col items-center justify-center gap-1 h-32 w-full max-w-[220px] hover:bg-slate-200 dark:hover:bg-slate-700 transition">
          <I d={Svg.eye} className="w-6 h-6" />
          <span className="text-sm font-bold">СПОЙЛЕР</span>
          <span className="text-xs">Нажмите, чтобы открыть</span>
        </button>
      );
    }
    if (/\.(mp4|webm|mov)$/i.test(url)) return <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-black"><video src={url} controls className="w-full h-auto max-h-[420px] object-contain" /></div>;
    if (/\.(mp3|wav|ogg|m4a)$/i.test(url)) return <AudioPlayer url={url} />;
    if (/\.(jpg|jpeg|png|gif|webp)$/i.test(url)) return <div className="mt-3"><img src={url} alt="" loading="lazy" className="max-w-full h-auto max-h-[420px] rounded-lg border border-slate-200 dark:border-slate-700 object-contain" onError={e => ((e.target as HTMLImageElement).style.display = "none")} /></div>;
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition">
        <span className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-md text-blue-600 dark:text-blue-400"><I d={Svg.file} className="w-5 h-5" /></span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-bold text-slate-800 dark:text-white truncate">{url.split("/").pop() || "Прикреплённый файл"}</span>
          <span className="block text-xs text-slate-500">Нажмите, чтобы скачать</span>
        </span>
      </a>
    );
  };

  const getReplies = (threadId: number) => {
    const direct = posts.filter((p: any) => p.parent_id === threadId);
    let all = [...direct];
    let last = 0;
    while (last !== all.length) {
      last = all.length;
      const ids = all.map((r: any) => r.id);
      const nested = posts.filter((p: any) => p.parent_id && ids.includes(p.parent_id) && !all.find((a: any) => a.id === p.id));
      all = [...all, ...nested];
    }
    return all.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  };

  const threads = posts.filter((p: any) => !p.parent_id);
  const filteredThreads = threads.filter((t: any) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return t.content.toLowerCase().includes(q) || (t.nickname && t.nickname.toLowerCase().includes(q));
    }
    return true;
  });

  const BoardList = ({ group }: { group: "global" | "yugu" }) => (
    <div className="flex flex-col gap-1">
      {BOARDS.filter(b => b.group === group).map(b => (
        <a key={b.slug} href={`/board/${b.slug}`} onClick={() => setIsMobileMenu(false)}
          className={`px-3 py-2 rounded-md text-sm transition ${b.slug === params.slug ? "bg-blue-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-bold" : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
          /{b.slug}/ — {b.name}
        </a>
      ))}
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#0b141a] text-slate-900 dark:text-slate-100 pb-20 font-sans relative">
      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
          <a href="/" className="shrink-0"><img src="/logo.png" alt="Logo" style={{ height: "34px", width: "auto" }} className="dark:brightness-0 dark:invert" /></a>
          <div className="flex items-center gap-2">
            <div className="relative" ref={menuRef}>
              <button onClick={() => setIsCreateOpen(!isCreateOpen)}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-600 text-white px-3 py-2 rounded-lg font-medium transition text-sm">
                <I d={Svg.plus} className="w-4 h-4" /><span className="hidden sm:inline">Создать тред</span>
              </button>
              {isCreateOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#1a282d] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl py-2 z-50 max-h-[70vh] overflow-y-auto">
                  <div className="px-4 py-1 text-xs font-bold text-slate-400 uppercase tracking-wider">Доски</div>
                  <BoardList group="global" />
                  <div className="px-4 py-1 mt-2 text-xs font-bold text-slate-400 uppercase tracking-wider border-t border-slate-100 dark:border-slate-800 pt-2">ЮГУ</div>
                  <BoardList group="yugu" />
                </div>
              )}
            </div>

            <div className="relative" ref={mobileMenuRef}>
              <button onClick={() => setIsMobileMenu(!isMobileMenu)}
                className="lg:hidden p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300" aria-label="Меню">
                <I d={isMobileMenu ? Svg.close : Svg.burger} className="w-5 h-5" />
              </button>
              {isMobileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#1a282d] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-2 z-50 flex flex-col gap-1">
                  <a href="/" className="px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800">Лента</a>
                  <button onClick={() => { setIsNewsOpen(!isNewsOpen); setIsMobileMenu(false); }} className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left"><I d={Svg.news} className="w-4 h-4" />Новость дня</button>
                  <a href="mailto:officialyurta@gmail.com" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={Svg.mail} className="w-4 h-4" />Написать админу</a>
                  <button onClick={toggleTheme} className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left"><I d={isDark ? Svg.sun : Svg.moon} className="w-4 h-4" />{isDark ? "Светлая тема" : "Тёмная тема"}</button>
                </div>
              )}
            </div>

            <button onClick={() => setIsNewsOpen(!isNewsOpen)} className="hidden lg:flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg"><I d={Svg.news} className="w-4 h-4" />Новость дня</button>
            <a href="mailto:officialyurta@gmail.com" className="hidden lg:flex p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300"><I d={Svg.mail} className="w-5 h-5" /></a>
            <button onClick={toggleTheme} className="hidden lg:flex p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300"><I d={isDark ? Svg.sun : Svg.moon} className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="lg:hidden overflow-x-auto border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#1a282d]">
          <div className="flex gap-2 px-3 py-2 w-max">
            {BOARDS.map(b => (
              <a key={b.slug} href={`/board/${b.slug}`}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition ${b.slug === params.slug ? "bg-blue-600 text-white border-blue-600" : b.group === "yugu" ? "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400" : "border-blue-200 dark:border-blue-900/50 text-blue-700 dark:text-blue-300"}`}>
                /{b.slug}/
              </a>
            ))}
          </div>
        </div>
      </header>

      {isNewsOpen && (
        <div className="bg-blue-50 dark:bg-[#121d21] border-b border-blue-200 dark:border-slate-800 p-4">
          <div className="max-w-5xl mx-auto">
            <h3 className="font-bold text-blue-800 dark:text-blue-400 mb-1">ОБНОВЛЕНИЕ</h3>
            <p className="text-slate-700 dark:text-slate-300 text-sm">Добавлены новые доски (признания, геймдев, ретро, визуальные новеллы и др.). ЮГУ-разделы вынесены в отдельную группу — писать в них можно как раньше.</p>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-3 sm:px-4">
        <div className="my-6 sm:my-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-1 uppercase">/{params.slug}/</h1>
          <h2 className="text-lg font-bold text-blue-800 dark:text-blue-400">{currentBoard.name}</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">{currentBoard.desc}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-6 bg-white dark:bg-[#1a282d] p-2 rounded-lg border border-slate-200 dark:border-slate-800">
          <div className="flex gap-2 w-full sm:w-auto">
            <button onClick={() => setActiveTab("board")} className={`flex-1 sm:flex-none px-4 py-2 text-sm font-bold rounded transition ${activeTab === "board" ? "bg-blue-100 dark:bg-slate-800 text-blue-800 dark:text-blue-300" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>Доска</button>
            <button onClick={() => setActiveTab("catalog")} className={`flex-1 sm:flex-none px-4 py-2 text-sm font-bold rounded transition ${activeTab === "catalog" ? "bg-blue-100 dark:bg-slate-800 text-blue-800 dark:text-blue-300" : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"}`}>Каталог</button>
          </div>
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"><I d={Svg.search} className="w-4 h-4" /></span>
            <input type="text" placeholder="Поиск..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="w-full border border-slate-300 dark:border-slate-700 bg-transparent rounded pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
          </div>
        </div>

        {activeTab === "board" && (
          <div ref={formRef} className="bg-white dark:bg-[#1a282d] rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm mb-8 overflow-hidden">
            <button onClick={() => setFormOpen(!formOpen)} className="w-full flex items-center justify-between px-4 sm:px-6 py-3 text-left">
              <h2 className="text-lg font-bold">{replyTo ? `Ответ на пост №${replyTo.id}` : "Создать новый тред"}</h2>
              <I d={Svg.chevron} className={`w-5 h-5 text-slate-400 transition-transform ${formOpen ? "rotate-180" : ""}`} />
            </button>

            {formOpen && (
              <div className="px-4 sm:px-6 pb-5">
                {replyTo && <button onClick={() => setReplyTo(null)} className="text-sm text-red-500 mb-2 hover:underline">Отменить ответ</button>}
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                  <button type="button" onClick={() => setShowEmojis(!showEmojis)}
                    className="self-start flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 font-medium bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 px-3 py-1.5 rounded border border-slate-200 dark:border-slate-700">
                    <I d={Svg.smile} className="w-4 h-4" />{showEmojis ? "Скрыть смайлы" : "Показать смайлы"}
                  </button>

                  {showEmojis && (
                    <div className="bg-slate-50 dark:bg-[#121d21] rounded border border-slate-200 dark:border-slate-800 overflow-hidden">
                      <div className="flex border-b border-slate-200 dark:border-slate-700">
                        <button type="button" onClick={() => setEmojiTab("png")} className={`flex-1 py-2 text-xs font-bold ${emojiTab === "png" ? "bg-white dark:bg-slate-800 text-blue-600" : "text-slate-500"}`}>Картинки</button>
                        <button type="button" onClick={() => setEmojiTab("text")} className={`flex-1 py-2 text-xs font-bold ${emojiTab === "text" ? "bg-white dark:bg-slate-800 text-blue-600" : "text-slate-500"}`}>Текстовые</button>
                      </div>
                      <div className="p-3">
                        {emojiTab === "png" ? (
                          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
                            {PNG_EMOJIS.map(n => (
                              <button key={n} type="button" onClick={() => insertEmoji(n, true)} className="p-1 hover:bg-white dark:hover:bg-slate-700 rounded transition">
                                <img src={`/emojis/${n}.png`} alt={n} className="w-6 h-6 mx-auto opacity-80 dark:brightness-0 dark:invert" onError={e => ((e.target as HTMLImageElement).style.display = "none")} />
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1 max-h-48 overflow-y-auto">
                            {TEXT_EMOJIS.map(e => (
                              <button key={e} type="button" onClick={() => insertEmoji(e, false)} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-700 px-1 py-2 rounded font-mono flex items-center justify-center break-all transition">
                                {e}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <input type="text" placeholder="Твой ник (необязательно)" value={nickname} onChange={e => setNickname(e.target.value)}
                    className="border border-slate-300 dark:border-slate-700 bg-transparent rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500" />
                  <textarea ref={textareaRef} placeholder="Текст сообщения..." value={content} onChange={e => setContent(e.target.value)} rows={4}
                    className="border border-slate-300 dark:border-slate-700 bg-transparent rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none font-mono" required />

                  <div className="flex flex-wrap items-center gap-4">
                    <label className="cursor-pointer text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <I d={Svg.attach} className="w-4 h-4" /><span className="truncate max-w-[180px]">{file ? file.name : "Прикрепить файл"}</span>
                      <input type="file" accept="image/*,video/*,audio/*,application/pdf,.doc,.docx,.zip,.rar" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" />
                    </label>
                    {file && (
                      <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={isSpoiler} onChange={e => setIsSpoiler(e.target.checked)} className="w-4 h-4 accent-blue-600" /> Спойлер
                      </label>
                    )}
                  </div>

                  <div className="mt-2 flex flex-col items-center gap-1">
                    <Turnstile ref={turnstileRef} siteKey="0x4AAAAAAF9rxOxsJCAeQlCH"
                      options={{ theme: isDark ? "dark" : "light", language: "ru" }}
                      onSuccess={token => setToken(token)}
                      onError={() => { setToken(null); setErrorMsg("Капча не загрузилась. Обновите страницу."); }} />
                    <span className={`flex items-center gap-1 text-[11px] ${captchaToken ? "text-green-600" : "text-slate-400"}`}>
                      {captchaToken ? <><I d={Svg.check} className="w-3 h-3" /> капча готова — можно отправлять</> : "ожидание капчи…"}
                    </span>
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-400 rounded-md text-sm">
                      ОШИБКА: {errorMsg}
                    </div>
                  )}

                  <div className="flex justify-end mt-1">
                    <button type="submit" disabled={loading || cooldown}
                      className={`font-bold py-2 px-6 rounded w-full sm:w-auto transition ${cooldown ? "bg-slate-400 text-white" : "bg-blue-700 hover:bg-blue-600 text-white"}`}>
                      {loading ? "Отправка..." : cooldown ? "Ждите 30 секунд..." : "Отправить"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-4">
          {isFetching ? (
            <div className="text-center text-slate-500 py-10">Загрузка...</div>
          ) : filteredThreads.length === 0 ? (
            <div className="text-center text-slate-500 py-10">Пусто...</div>
          ) : activeTab === "catalog" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredThreads.map((thread: any) => {
                const replies = getReplies(thread.id);
                return (
                  <div key={thread.id} onClick={() => scrollToPost(thread.id)}
                    className="group cursor-pointer bg-white dark:bg-[#1a282d] rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-400 flex overflow-hidden h-32">
                    {thread.image_url && !thread.is_spoiler ? (
                      <div className="w-24 bg-slate-100 dark:bg-[#121d21] shrink-0 border-r border-slate-200 dark:border-slate-700">
                        <img src={thread.image_url} alt="" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-24 bg-slate-100 dark:bg-[#121d21] shrink-0 border-r border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400">
                        <I d={Svg.attach} className="w-5 h-5" />
                      </div>
                    )}
                    <div className="p-3 flex flex-col justify-between flex-grow min-w-0">
                      <div>
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate mb-1">{thread.nickname || "Аноним"}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 break-words">{thread.content}</p>
                      </div>
                      <div className="flex justify-between items-center mt-2 text-[11px] text-slate-400">
                        <span>№{thread.id}</span><span>Ответов: {replies.length}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            filteredThreads.map((thread: any) => {
              const replies = getReplies(thread.id);
              return (
                <div id={`post-${thread.id}`} key={thread.id}
                  className="bg-white dark:bg-[#1a282d] rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
                  <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className={`font-bold ${thread.nickname ? "text-blue-700 dark:text-blue-400" : "text-slate-500 dark:text-slate-400"}`}>{thread.nickname || "Аноним"}</span>
                      <span className="text-xs text-slate-400">{new Date(thread.created_at).toLocaleString("ru-RU")}</span>
                      <span className="text-xs text-slate-400 ml-auto">№{thread.id} · Ответов: {replies.length}</span>
                      <button onClick={() => handleShare(thread.id)} className="text-slate-400 hover:text-blue-500"><I d={Svg.share} className="w-4 h-4" /></button>
                      <a href={`mailto:officialyurta@gmail.com?subject=Жалоба на пост №${thread.id}&body=Причина: `} className="text-slate-400 hover:text-red-500"><I d={Svg.warn} className="w-4 h-4" /></a>
                    </div>
                    <div className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">{renderContent(thread.content)}</div>
                    <PostMedia url={thread.image_url} isSpoiler={thread.is_spoiler} />
                  </div>

                  {replies.length > 0 && (
                    <div className="bg-slate-50 dark:bg-[#121d21] flex flex-col">
                      {replies.map((reply: any) => (
                        <div id={`post-${reply.id}`} key={reply.id} className="p-4 border-t border-slate-100 dark:border-slate-800 ml-4 border-l-2 border-l-blue-300 dark:border-l-blue-900">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`font-bold text-sm ${reply.nickname ? "text-blue-700 dark:text-blue-400" : "text-slate-500 dark:text-slate-400"}`}>{reply.nickname || "Аноним"}</span>
                            <span className="text-xs text-slate-400">{new Date(reply.created_at).toLocaleString("ru-RU")}</span>
                            <span className="text-xs text-slate-400 ml-auto">№{reply.id}</span>
                          </div>
                          <div className="text-slate-800 dark:text-slate-200 text-sm whitespace-pre-wrap">{renderContent(reply.content)}</div>
                          <PostMedia url={reply.image_url} isSpoiler={reply.is_spoiler} />
                          <div className="mt-2 flex justify-end">
                            <button onClick={() => handleReplyClick(reply.id)} className="text-xs text-slate-400 hover:text-blue-500">Ответить</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="p-3 bg-white dark:bg-[#1a282d] border-t border-slate-100 dark:border-slate-800">
                    <button onClick={() => handleReplyClick(thread.id)} className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-400 hover:underline font-medium">
                      <I d={Svg.reply} className="w-4 h-4" />Ответить в тред
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {showScrollTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 p-3 bg-blue-700 hover:bg-blue-600 text-white rounded-full shadow-lg transition z-50">
          <I d={Svg.up} className="w-5 h-5" />
        </button>
      )}
    </main>
  );
}
