"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";
import { boardBySlug } from "@/lib/boards";
import Sidebar from "@/components/Sidebar";
import TitleToast from "@/components/TitleToast";
import TitleBadges from "@/components/TitleBadges";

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
  burger: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  grid: <><rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/></>,
  dots: <><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/></>,
  reply: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  share: <><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="15" x2="12" y2="3" /></>,
  warn: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  heart: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  book: <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>,
  file: <><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></>,
  play: <polygon points="6 3 20 12 6 21 6 3" />,
  pause: <><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>,
  vol: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" /></>,
  mute: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="22" y1="9" x2="16" y2="15" /><line x1="16" y1="9" x2="22" y2="15" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /><line x1="4" y1="4" x2="20" y2="20" /></>,
  copy: <><rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></>,
  chat: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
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
  const setV = (v: number) => { setVol(v); setMuted(v === 0); if (aRef.current) { aRef.current.volume = v; aRef.current.muted = v === 0; } };
  const pct = dur ? (t / dur) * 100 : 0;
  const fmt = (s: number) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
  const name = decodeURIComponent((url.split("/").pop() || "Аудио").replace(/\.[^.]+$/, ""));

  return (
    <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#16232a] p-3 flex items-center gap-3">
      <audio ref={aRef} src={url} preload="metadata" />
      <style>{`@keyframes yeq{0%,100%{height:25%}50%{height:100%}}`}</style>
      <button onClick={toggle} aria-label={playing ? "Пауза" : "Играть"}
        className="shrink-0 w-11 h-11 rounded-full bg-blue-600 hover:bg-blue-500 active:scale-95 text-white flex items-center justify-center transition">
        <I d={playing ? P.pause : P.play} className="w-5 h-5" fill />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{name}</span>
          <span className="flex items-end gap-[2px] h-3 shrink-0" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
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
            <button onClick={() => { const n = !muted; setMuted(n); if (aRef.current) aRef.current.muted = n; }} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Звук">
              <I d={muted || vol === 0 ? P.mute : P.vol} className="w-4 h-4" />
            </button>
            <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : vol} onChange={(e) => setV(parseFloat(e.target.value))} className="yurta-range w-16" aria-label="Громкость" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [isDark, setIsDark] = useState(true);
  const [posts, setPosts] = useState<any[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState<number | false>(false);
  const [isNewsOpen, setIsNewsOpen] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Record<number, boolean>>({});
  const [mobileBoards, setMobileBoards] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [newTitles, setNewTitles] = useState<Array<{ name: string; rarity: string; color: string }> | null>(null);
  const [titlesMap, setTitlesMap] = useState<Record<string, any[]>>({});
  const [userId, setUserId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const allPosts = posts.flatMap((root: any) => [root, ...root.replies]);
  const postToRootMap: Record<number, number> = {};
  posts.forEach((root: any) => {
    postToRootMap[root.id] = root.id;
    root.replies.forEach((r: any) => { postToRootMap[r.id] = root.id; });
  });

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== "light") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else { document.documentElement.classList.remove("dark"); setIsDark(false); }
    checkUser();
    fetchGlobalFeed();
    fetchCounts();
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // === АВТОМАТИЧЕСКОЕ СОЗДАНИЕ СЕССИИ ПРИ ВХОДЕ ===
  const checkUser = async () => {
    const supabase = getSupabase();
    let { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      const { data } = await supabase.auth.signInAnonymously();
      session = data.session;
    }
    if (session) setUserId(session.user.id);
  };

  const fetchCounts = async () => {
    const supabase = getSupabase();
    const { data } = await supabase.from("posts").select("board_slug");
    if (data) {
      const obj: Record<string, number> = {};
      data.forEach((p: any) => { obj[p.board_slug] = (obj[p.board_slug] || 0) + 1; });
      setCounts(obj);
    }
  };

  const fetchGlobalFeed = async () => {
    const supabase = getSupabase();
    const { data } = await supabase.from("posts").select("*").order("created_at", { ascending: false });
    if (data) {
      const roots = data.filter((p: any) => !p.parent_id);
      const withReplies = roots.map((root: any) => {
        const all: any[] = [];
        const queue = [root.id];
        while (queue.length > 0) {
          const cur = queue.shift();
          const children = data.filter((p: any) => p.parent_id === cur);
          all.push(...children);
          queue.push(...children.map((c: any) => c.id));
        }
        all.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        return { ...root, replies: all };
      });
      setPosts(withReplies);

      const ids = Array.from(new Set(data.map((p: any) => p.user_id).filter(Boolean)));
      if (ids.length > 0) {
        try {
          const res = await fetch("/api/get-titles", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userIds: ids }),
          });
          const r = await res.json();
          setTitlesMap(r.map || {});
        } catch { setTitlesMap({}); }
      } else {
        setTitlesMap({});
      }
    }
  };

  const toggleReplies = (id: number) => setExpandedReplies((p) => ({ ...p, [id]: !p[id] }));

  const handleShare = (post: any) => {
    const text = post.content || "";
    const truncatedText = text.length > 300 ? text.substring(0, 300) + "..." : text;
    const author = post.nickname || "Аноним";
    const board = post.board_slug;
    const date = new Date(post.created_at).toLocaleDateString("ru-RU");
    const url = `https://y-u-r-t-a.ru/board/${board}/${post.id}`;
    const shareText = `💬 ${truncatedText}\n\n👤 ${author} | 📁 /${board}/ | 📅 ${date}\n\n🔗 Читать полностью: ${url}`;
    navigator.clipboard.writeText(shareText).then(() => {
      setCopied(post.id);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const toggleTheme = () => {
    if (isDark) { document.documentElement.classList.remove("dark"); localStorage.setItem("theme", "light"); setIsDark(false); }
    else { document.documentElement.classList.add("dark"); localStorage.setItem("theme", "dark"); setIsDark(true); }
  };
  const copyLink = () => { navigator.clipboard.writeText("https://y-u-r-t-a.ru").then(() => { setCopied(-1); setTimeout(() => setCopied(false), 3000); }); };

  const renderContent = (text: string) => {
    if (!text) return null;
    let f = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    f = f.replace(/&gt;&gt;(\d+)/g, (_m, idStr) => {
      const targetId = parseInt(idStr);
      const targetPost = allPosts.find((p: any) => p.id === targetId);
      if (!targetPost) return `<span class="text-slate-400">>>${idStr}</span>`;
      const targetSlug = targetPost.board_slug || "general";
      const isRoot = targetPost.parent_id === null;
      const rootId = postToRootMap[targetId] || targetId;
      if (isRoot) {
        return `<a href="/board/${targetSlug}/${targetId}" class="text-blue-700 dark:text-blue-400 hover:underline font-bold">>>${idStr}</a>`;
      } else {
        return `<a href="/board/${targetSlug}/${rootId}#post-${targetId}" class="text-blue-700 dark:text-blue-400 hover:underline font-bold">>>${idStr}</a>`;
      }
    });
    PNG_EMOJIS.forEach((n) => { f = f.split(`:${n}:`).join(`<img src="/emojis/${n}.png" alt="${n}" class="inline-block w-5 h-5 mx-1 align-text-bottom dark:brightness-0 dark:invert" onerror="this.style.display='none'" />`); });
    TEXT_EMOJIS.forEach((e) => { const safe = e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); f = f.replace(new RegExp(safe, "g"), `<span style="color:#2563eb;font-weight:bold;">${e}</span>`); });
    f = f.replace(/\n/g, "<br/>");
    return <div dangerouslySetInnerHTML={{ __html: f }} />;
  };

  const RenderMedia = ({ url }: { url: string }) => {
    if (!url) return null;
    if (/\.(mp4|webm|mov)$/i.test(url)) return <div className="my-3 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-black"><video src={url} controls className="w-full h-auto max-h-[400px] object-contain" /></div>;
    if (/\.(mp3|wav|ogg|m4a)$/i.test(url)) return <div className="my-3"><AudioPlayer url={url} /></div>;
    if (/\.(jpg|jpeg|png|gif|webp)/i.test(url)) return <div className="my-3"><img src={url} alt="" loading="lazy" className="w-full h-auto max-h-[400px] rounded-lg border border-slate-200 dark:border-slate-700 object-contain" onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} /></div>;
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="my-3 flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition">
        <span className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-md text-blue-600 dark:text-blue-400"><I d={P.file} className="w-5 h-5" /></span>
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-bold text-slate-800 dark:text-white truncate">{url.split("/").pop() || "Прикреплённый файл"}</span>
          <span className="block text-xs text-slate-500">Нажмите, чтобы скачать</span>
        </span>
      </a>
    );
  };

  const ExpandableText = ({ text, max = 200 }: { text: string; max?: number }) => {
    const [exp, setExp] = useState(false);
    if (!text) return null;
    if (text.length <= max) return <div className="text-base text-slate-900 dark:text-white mb-2 leading-relaxed whitespace-pre-wrap">{renderContent(text)}</div>;
    return (
      <div className="text-base text-slate-900 dark:text-white mb-2 leading-relaxed whitespace-pre-wrap">
        {exp ? renderContent(text) : renderContent(text.substring(0, max) + "... ")}
        <button onClick={() => setExp(!exp)} className="text-blue-600 dark:text-blue-400 hover:underline text-sm ml-1">{exp ? "Скрыть" : "Читать дальше"}</button>
      </div>
    );
  };

  const quickLinks = [
    { href: "/rules", label: "Правила Юрты", d: P.book, tint: "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" },
    { href: "/guide", label: "Как пользоваться?", d: P.info, tint: "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" },
    { href: "/titles", label: "Титулы", d: P.trophy, tint: "bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400" },
    { href: "/chat", label: "Анон-чат", d: P.chat, tint: "bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" },
  ];

  return (
    <main className="min-h-screen bg-slate-100 dark:bg-[#0b141a] text-slate-900 dark:text-slate-200 font-sans">
      {newTitles && <TitleToast titles={newTitles} onClose={() => setNewTitles(null)} />}

      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
          <a href="/" className="flex items-center gap-2 shrink-0">
            <img src="/logo.png" alt="Logo" style={{ height: "34px", width: "auto" }} className="dark:brightness-0 dark:invert" />
            <span className="text-lg font-black uppercase tracking-wider sm:hidden">Y.U.R.T.A</span>
          </a>

          <div className="flex items-center gap-2">
            <button onClick={() => setMobileBoards(true)}
              className="lg:hidden flex items-center gap-1.5 p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
              aria-label="Разделы">
              <I d={P.grid} className="w-5 h-5" />
              <span className="text-sm font-bold">Разделы</span>
            </button>

            <button onClick={() => setIsNewsOpen(!isNewsOpen)} className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg">
              <I d={P.news} className="w-4 h-4" />Новость дня
            </button>

            <a href="/board/general" className="flex items-center gap-2 bg-blue-700 hover:bg-blue-600 text-white px-3 py-2 rounded-lg font-medium text-sm transition">
              <I d={P.plus} className="w-4 h-4" /><span className="hidden sm:inline">Создать тред</span>
            </a>

            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
                aria-label="Ещё">
                <I d={menuOpen ? P.close : P.dots} className="w-5 h-5" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a282d] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-2 z-50 flex flex-col gap-1">
                  <a href="/" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.news} className="w-4 h-4" />Лента</a>
                  <a href="/titles" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.trophy} className="w-4 h-4" />Титулы</a>
                  <a href="/chat" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.chat} className="w-4 h-4" />Анон-чат</a>
                  <button onClick={() => { setIsNewsOpen(!isNewsOpen); setMenuOpen(false); }} className="md:hidden flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left"><I d={P.news} className="w-4 h-4" />Новость дня</button>
                  <a href="mailto:officialyurta@gmail.com" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.mail} className="w-4 h-4" />Написать админу</a>
                  <button onClick={() => { toggleTheme(); setMenuOpen(false); }} className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left">
                    <I d={isDark ? P.sun : P.moon} className="w-4 h-4" />{isDark ? "Светлая тема" : "Тёмная тема"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {isNewsOpen && (
          <div className="bg-blue-50 dark:bg-[#121d21] border-t border-blue-200 dark:border-slate-800 px-4 py-3">
            <div className="max-w-7xl mx-auto">
              <h3 className="font-bold text-blue-800 dark:text-blue-400 mb-1">ОБНОВЛЕНИЕ</h3>
              <p className="text-slate-700 dark:text-slate-300 text-sm">{DAILY_NEWS}</p>
            </div>
          </div>
        )}
      </header>

      {mobileBoards && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileBoards(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] bg-white dark:bg-[#1a282d] rounded-t-2xl shadow-2xl flex flex-col animate-slide-up">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
              <span className="font-bold">Разделы</span>
              <button onClick={() => setMobileBoards(false)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><I d={P.close} className="w-5 h-5" /></button>
            </div>
            <div className="overflow-y-auto p-3 pb-24 yurta-scroll">
              <Sidebar counts={counts} />
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-5 grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_240px] gap-5">
        <aside className="hidden lg:block self-start sticky top-[68px] max-h-[calc(100vh-80px)] overflow-y-auto yurta-scroll">
          <div className="flex flex-col gap-4">
            <div className="hidden lg:flex justify-center w-full">
              <img src="/title.png" alt="Y.U.R.T.A" className="w-full h-auto object-contain dark:brightness-0 dark:invert" />
            </div>
            <Sidebar counts={counts} />
          </div>
        </aside>

        <section className="min-w-0 flex flex-col gap-4">
          <div className="lg:hidden flex flex-col gap-3">
            <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <div className="flex items-center gap-2 mb-2"><I d={P.heart} className="w-5 h-5 text-red-500" /><h2 className="text-sm font-bold uppercase tracking-wide">Поддержать</h2></div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">Здесь пока мало людей. Скинь ссылку однокурсникам — это правда помогает.</p>
              <button onClick={copyLink} className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-bold transition ${copied === -1 ? "bg-green-600 text-white" : "bg-blue-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 hover:bg-blue-200"}`}>
                <I d={copied === -1 ? P.check : P.copy} className="w-4 h-4" />{copied === -1 ? "Скопировано" : "Скопировать ссылку"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quickLinks.map((l) => (
                <a key={l.href} href={l.href} className="bg-white dark:bg-[#1a282d] px-3 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition flex items-center gap-2.5">
                  <span className={`${l.tint} p-2 rounded`}><I d={l.d} className="w-4 h-4" /></span>
                  <span className="font-bold text-sm leading-tight">{l.label}</span>
                </a>
              ))}
            </div>
          </div>

          {posts.length === 0 ? (
            <div className="text-center py-20 text-slate-500 bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="flex justify-center mb-4"><div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
              <p>Загрузка...</p>
            </div>
          ) : posts.map((post: any) => {
            const isExp = expandedReplies[post.id];
            const mediaUrl = post.image_url;
            const hasImage = mediaUrl && /\.(jpg|jpeg|png|gif|webp)/i.test(mediaUrl);
            const hasVideo = mediaUrl && /\.(mp4|webm|mov)/i.test(mediaUrl);
            return (
              <article key={post.id} id={`post-${post.id}`} className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col hover:border-slate-300 dark:hover:border-slate-600 transition scroll-mt-20">
                {(hasImage || hasVideo) && !post.is_spoiler && (
                  <div className="w-full border-b border-slate-100 dark:border-slate-800">
                    {hasImage ? (
                      <img src={mediaUrl} alt="" loading="lazy" className="w-full h-auto max-h-[500px] object-contain bg-slate-50 dark:bg-[#121d21]" />
                    ) : (
                      <video src={mediaUrl} controls className="w-full h-auto max-h-[500px] object-contain bg-black" />
                    )}
                  </div>
                )}

                <div className="p-4 sm:p-5 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-sm text-slate-500 flex-wrap">
                    <a href={`/board/${post.board_slug}`} className="font-bold text-blue-700 dark:text-blue-400 hover:underline">/{post.board_slug}/</a>
                    <span>·</span>
                    <span>{new Date(post.created_at).toLocaleDateString("ru-RU")}</span>
                    <span>·</span>
                    <span className="text-blue-600 dark:text-blue-400">{post.nickname || "Аноним"}</span>
                    <TitleBadges titles={post.user_id ? (titlesMap[post.user_id] || []) : []} />
                  </div>

                  <ExpandableText text={post.content} />

                  {!hasImage && !hasVideo && <RenderMedia url={mediaUrl} />}
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 pb-4 pt-1 flex-wrap">
                  <button onClick={() => toggleReplies(post.id)}
                    className={`flex items-center gap-2 text-sm font-bold px-2.5 sm:px-3 py-1.5 rounded-lg transition whitespace-nowrap ${isExp ? "bg-blue-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
                    <I d={P.reply} className="w-4 h-4" />
                    <span className="tabular-nums">{post.replies.length}</span>
                    <span className="hidden sm:inline">Ответов</span>
                    <I d={P.chevron} className={`w-3.5 h-3.5 transition-transform ${isExp ? "rotate-180" : ""}`} />
                  </button>
                  <button onClick={() => handleShare(post)}
                    className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 sm:px-3 py-1.5 rounded-lg transition whitespace-nowrap">
                    <I d={copied === post.id ? P.check : P.share} className="w-4 h-4" />
                    <span className="hidden sm:inline">{copied === post.id ? "Скопировано!" : "Поделиться"}</span>
                  </button>
                  <a href={`mailto:officialyurta@gmail.com?subject=Жалоба на пост №${post.id}&body=Причина: `}
                    className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 sm:px-3 py-1.5 rounded-lg transition whitespace-nowrap ml-auto">
                    <I d={P.warn} className="w-4 h-4" /><span className="hidden sm:inline">Жалоба</span>
                  </a>
                </div>

                {isExp && post.replies.length > 0 && (
                  <div className="bg-slate-50 dark:bg-[#121d21] border-t border-slate-100 dark:border-slate-800 p-4 sm:p-5 flex flex-col gap-3">
                    {post.replies.map((r: any) => (
                      <div key={r.id} id={`post-${r.id}`} className="text-sm pl-3 border-l-2 border-slate-300 dark:border-slate-700 scroll-mt-20">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">{r.nickname || "Аноним"}</span>
                          <TitleBadges titles={r.user_id ? (titlesMap[r.user_id] || []) : []} />
                          <span className="text-[10px] text-slate-400">{new Date(r.created_at).toLocaleString("ru-RU")}</span>
                        </div>
                        <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{renderContent(r.content)}</div>
                        <RenderMedia url={r.image_url} />
                      </div>
                    ))}
                    <div className="mt-2 text-center">
                      <a href={`/board/${post.board_slug}/${post.id}`} className="inline-block text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline bg-blue-50 dark:bg-slate-800 px-4 py-2 rounded-full">Открыть тред</a>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        <aside className="hidden xl:block self-start sticky top-[68px] max-h-[calc(100vh-80px)] overflow-y-auto yurta-scroll flex flex-col gap-4">
          <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center gap-2 mb-2"><I d={P.heart} className="w-5 h-5 text-red-500" /><h2 className="text-sm font-bold uppercase tracking-wide">Поддержать</h2></div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">Здесь пока мало людей. Скинь ссылку однокурсникам — это правда помогает.</p>
            <button onClick={copyLink} className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-bold transition ${copied === -1 ? "bg-green-600 text-white" : "bg-blue-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 hover:bg-blue-200"}`}>
              <I d={copied === -1 ? P.check : P.copy} className="w-4 h-4" />{copied === -1 ? "Скопировано" : "Скопировать ссылку"}
            </button>
          </div>
          {quickLinks.map((l) => (
            <a key={l.href} href={l.href} className="bg-white dark:bg-[#1a282d] px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition flex items-center gap-3">
              <span className={`${l.tint} p-2 rounded`}><I d={l.d} className="w-4 h-4" /></span>
              <span className="font-bold text-sm">{l.label}</span>
            </a>
          ))}
        </aside>
      </div>

      <style>{`@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}.animate-slide-up{animation:slideUp .25s ease-out}`}</style>
    </main>
  );
}
