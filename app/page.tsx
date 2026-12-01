"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";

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

const DAILY_NEWS = "Теперь в треды можно прикреплять не только фото и видео, но и аудио. Поделитесь любимым треком! Также добавлены новые доски: признания, геймдев, ретро, визуальные новеллы и другие. ЮГУ-разделы вынесены в отдельную группу.";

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

/* ===================== SVG-ИКОНКИ ===================== */
const Svg = {
  plus: <path d="M12 5v14M5 12h14" />,
  news: <><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z"/></>,
  mail: <><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m4.93-17.07 1.41 1.41M4.93 19.07l1.41-1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></>,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  burger: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  reply: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  share: <><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="15" x2="12" y2="3"/></>,
  warn: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
  heart: <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />,
  book: <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />,
  info: <><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></>,
  file: <><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></>,
  play: <polygon points="6 3 20 12 6 21 6 3" />,
  pause: <><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></>,
  vol: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/></>,
  mute: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/><line x1="4" y1="4" x2="20" y2="20"/></>,
  copy: <><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></>,
  check: <path d="M20 6 9 17l-5-5" />,
};

function I({ d, className = "w-4 h-4", fill = false }: { d: React.ReactNode; className?: string; fill?: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {d}
    </svg>
  );
}

/* ===================== ПЛЕЕР ===================== */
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

export default function Home() {
  const [isDark, setIsDark] = useState(true);
  const [posts, setPosts] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isNewsOpen, setIsNewsOpen] = useState(false);
  const [isMobileMenu, setIsMobileMenu] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Record<number, boolean>>({});

  const createMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== "light") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else { document.documentElement.classList.remove("dark"); setIsDark(false); }
    fetchGlobalFeed();
    fetchCounts();
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (createMenuRef.current && !createMenuRef.current.contains(e.target as Node)) setIsCreateOpen(false);
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) setIsMobileMenu(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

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
    }
  };

  const toggleReplies = (id: number) => setExpandedReplies(p => ({ ...p, [id]: !p[id] }));
  const handleShare = (id: number, slug: string) => {
    navigator.clipboard.writeText(`https://y-u-r-t-a.ru/board/${slug}#post-${id}`).then(() => alert("Ссылка скопирована!"));
  };
  const toggleTheme = () => {
    if (isDark) { document.documentElement.classList.remove("dark"); localStorage.setItem("theme", "light"); setIsDark(false); }
    else { document.documentElement.classList.add("dark"); localStorage.setItem("theme", "dark"); setIsDark(true); }
  };
  const copyLink = () => {
    navigator.clipboard.writeText("https://y-u-r-t-a.ru").then(() => { setCopied(true); setTimeout(() => setCopied(false), 3000); });
  };

  const renderContent = (text: string) => {
    if (!text) return null;
    let f = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    f = f.replace(/&gt;&gt;(\d+)/g, (_m, id) =>
      `<a href="/board/${posts.find((p: any) => p.id === parseInt(id))?.board_slug || "general"}#post-${id}" class="text-blue-700 dark:text-blue-400 hover:underline font-bold">>>${id}</a>`);
    PNG_EMOJIS.forEach(n => { f = f.split(`:${n}:`).join(`<img src="/emojis/${n}.png" alt="${n}" class="inline-block w-5 h-5 mx-1 align-text-bottom dark:brightness-0 dark:invert" onerror="this.style.display='none'" />`); });
    TEXT_EMOJIS.forEach(e => {
      const safe = e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      f = f.replace(new RegExp(safe, "g"), `<span style="color:#2563eb;font-weight:bold;">${e}</span>`);
    });
    f = f.replace(/\n/g, "<br/>");
    return <div dangerouslySetInnerHTML={{ __html: f }} />;
  };

  const RenderMedia = ({ url }: { url: string }) => {
    if (!url) return null;
    if (/\.(mp4|webm|mov)$/i.test(url)) return <div className="my-3 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-black"><video src={url} controls className="w-full h-auto max-h-[400px] object-contain" /></div>;
    if (/\.(mp3|wav|ogg|m4a)$/i.test(url)) return <div className="my-3"><AudioPlayer url={url} /></div>;
    if (/\.(jpg|jpeg|png|gif|webp)$/i.test(url)) return <div className="my-3"><img src={url} alt="" loading="lazy" className="max-w-full h-auto max-h-[400px] rounded-lg border border-slate-200 dark:border-slate-700 object-contain" onError={e => ((e.target as HTMLImageElement).style.display = "none")} /></div>;
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className="my-3 flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-400 transition">
        <span className="bg-blue-100 dark:bg-blue-900/40 p-2 rounded-md text-blue-600 dark:text-blue-400"><I d={Svg.file} className="w-5 h-5" /></span>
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
    if (text.length <= max) return <div className="text-[15px] text-slate-900 dark:text-white mb-2 leading-relaxed whitespace-pre-wrap">{renderContent(text)}</div>;
    return (
      <div className="text-[15px] text-slate-900 dark:text-white mb-2 leading-relaxed whitespace-pre-wrap">
        {exp ? renderContent(text) : renderContent(text.substring(0, max) + "... ")}
        <button onClick={() => setExp(!exp)} className="text-blue-600 dark:text-blue-400 hover:underline text-sm ml-1">{exp ? "Скрыть" : "Читать дальше"}</button>
      </div>
    );
  };

  const BoardList = ({ group }: { group: "global" | "yugu" }) => (
    <ul className="flex flex-col gap-1.5">
      {BOARDS.filter(b => b.group === group).map(b => (
        <li key={b.slug}>
          <a href={`/board/${b.slug}`} onClick={() => setIsMobileMenu(false)}
            className="flex justify-between items-start gap-2 px-2 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 group">
            <span className="min-w-0">
              <span className="block text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-500 transition">/{b.slug}/</span>
              <span className="block text-xs text-slate-400 dark:text-slate-500 truncate">{b.name}</span>
            </span>
            {counts[b.slug] > 0 && <span className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 shrink-0 mt-0.5 group-hover:bg-blue-100 group-hover:text-blue-600 transition">{counts[b.slug]}</span>}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <main className="min-h-screen bg-slate-100 dark:bg-[#0b141a] text-slate-900 dark:text-slate-200 font-sans">
      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
          <a href="/" className="flex items-center gap-2 shrink-0">
            <img src="/logo.png" alt="Logo" style={{ height: "34px", width: "auto" }} className="dark:brightness-0 dark:invert" />
            <span className="text-lg font-black uppercase tracking-wider sm:hidden">Y.U.R.T.A</span>
          </a>

          <div className="flex items-center gap-2">
            <div className="relative" ref={createMenuRef}>
              <button onClick={() => setIsCreateOpen(!isCreateOpen)}
                className="flex items-center gap-2 bg-blue-700 hover:bg-blue-600 text-white px-3 py-2 rounded-lg font-medium transition text-sm">
                <I d={Svg.plus} className="w-4 h-4" />
                <span className="hidden sm:inline">Создать тред</span>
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
                  <a href="/" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800">Лента</a>
                  <button onClick={() => { setIsNewsOpen(!isNewsOpen); setIsMobileMenu(false); }} className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left"><I d={Svg.news} className="w-4 h-4" />Новость дня</button>
                  <a href="mailto:officialyurta@gmail.com" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800"><I d={Svg.mail} className="w-4 h-4" />Написать админу</a>
                  <button onClick={toggleTheme} className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left"><I d={isDark ? Svg.sun : Svg.moon} className="w-4 h-4" />{isDark ? "Светлая тема" : "Тёмная тема"}</button>
                </div>
              )}
            </div>

            <button onClick={() => setIsNewsOpen(!isNewsOpen)} className="hidden lg:flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg transition">
              <I d={Svg.news} className="w-4 h-4" />Новость дня
            </button>
            <a href="mailto:officialyurta@gmail.com" className="hidden lg:flex p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300" title="Написать админу"><I d={Svg.mail} className="w-5 h-5" /></a>
            <button onClick={toggleTheme} className="hidden lg:flex p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300">
              <I d={isDark ? Svg.sun : Svg.moon} className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Горизонтальный скролл досок — только на мобиле */}
        <div className="lg:hidden overflow-x-auto scrollbar-none border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#1a282d]">
          <div className="flex gap-2 px-3 py-2 w-max">
            {BOARDS.map(b => (
              <a key={b.slug} href={`/board/${b.slug}`}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition ${b.group === "yugu" ? "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400" : "border-blue-200 dark:border-blue-900/50 text-blue-700 dark:text-blue-300"}`}>
                /{b.slug}/ {counts[b.slug] > 0 ? `· ${counts[b.slug]}` : ""}
              </a>
            ))}
          </div>
        </div>
      </header>

      {isNewsOpen && (
        <div className="bg-blue-50 dark:bg-[#121d21] border-b border-blue-200 dark:border-slate-800 p-4">
          <div className="max-w-6xl mx-auto">
            <h3 className="font-bold text-blue-800 dark:text-blue-400 mb-1">ОБНОВЛЕНИЕ</h3>
            <p className="text-slate-700 dark:text-slate-300 text-sm">{DAILY_NEWS}</p>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-2 sm:px-4 py-6 flex flex-col lg:flex-row gap-6">
        <aside className="hidden lg:flex lg:w-1/3 xl:w-1/4 flex-col gap-4">
          <div className="flex justify-center w-full mb-2">
            <img src="/title.png" alt="Y.U.R.T.A" className="w-full h-auto object-contain dark:brightness-0 dark:invert" />
          </div>

          <div className="bg-white dark:bg-[#1a282d] rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex items-center gap-2 mb-2">
              <I d={Svg.heart} className="w-5 h-5 text-red-500" />
              <h2 className="text-sm font-bold uppercase tracking-wide">Поддержать проект</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
              Здесь пока мало людей. Если сайт зашёл — скинь ссылку однокурсникам. Это правда помогает.
            </p>
            <button onClick={copyLink} className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-bold transition ${copied ? "bg-green-600 text-white" : "bg-blue-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 hover:bg-blue-200"}`}>
              <I d={copied ? Svg.check : Svg.copy} className="w-4 h-4" />{copied ? "Скопировано" : "Скопировать ссылку"}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <a href="/rules" className="bg-white dark:bg-[#1a282d] px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition flex items-center gap-3">
              <span className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded text-blue-600 dark:text-blue-400"><I d={Svg.book} className="w-4 h-4" /></span>
              <span className="font-bold text-sm">Правила Юрты</span>
            </a>
            <a href="/guide" className="bg-white dark:bg-[#1a282d] px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition flex items-center gap-3">
              <span className="bg-emerald-50 dark:bg-emerald-900/30 p-2 rounded text-emerald-600 dark:text-emerald-400"><I d={Svg.info} className="w-4 h-4" /></span>
              <span className="font-bold text-sm">Как пользоваться?</span>
            </a>
          </div>

          <div className="bg-white dark:bg-[#1a282d] rounded-lg border border-slate-200 dark:border-slate-800 p-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Доски</h3>
            <BoardList group="global" />
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-4 mb-2 pt-3 border-t border-slate-100 dark:border-slate-800">ЮГУ</h3>
            <BoardList group="yugu" />
          </div>
        </aside>

        <div className="w-full lg:w-2/3 xl:w-3/4 flex flex-col gap-4">
          {posts.length === 0 ? (
            <div className="text-center py-20 text-slate-500">Пока пусто. Создайте первый тред.</div>
          ) : posts.map((post: any) => {
            const isExp = expandedReplies[post.id];
            return (
              <article key={post.id} className="bg-white dark:bg-[#1a282d] rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col hover:border-slate-300 dark:hover:border-slate-600 transition">
                <div className="p-3 sm:p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1 flex-wrap">
                    <a href={`/board/${post.board_slug}`} className="font-bold text-blue-700 dark:text-blue-400 hover:underline">/{post.board_slug}/</a>
                    <span>·</span>
                    <span>{new Date(post.created_at).toLocaleDateString("ru-RU")}</span>
                    <span>·</span>
                    <span className="text-blue-600 dark:text-blue-400">{post.nickname || "Аноним"}</span>
                  </div>
                  <ExpandableText text={post.content} />
                  <RenderMedia url={post.image_url} />
                </div>

                <div className="flex items-center gap-2 px-3 sm:px-4 pb-3">
                  <button onClick={() => toggleReplies(post.id)}
                    className={`flex items-center gap-2 text-xs font-bold px-2.5 py-1.5 rounded transition ${isExp ? "bg-blue-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
                    <I d={Svg.reply} className="w-4 h-4" />{post.replies.length}
                    <I d={Svg.chevron} className={`w-3.5 h-3.5 transition-transform ${isExp ? "rotate-180" : ""}`} />
                  </button>
                  <button onClick={() => handleShare(post.id, post.board_slug)} className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 rounded transition">
                    <I d={Svg.share} className="w-4 h-4" /><span className="hidden sm:inline">Поделиться</span>
                  </button>
                  <a href={`mailto:officialyurta@gmail.com?subject=Жалоба на пост №${post.id}&body=Причина: `} className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 rounded transition ml-auto">
                    <I d={Svg.warn} className="w-4 h-4" /><span className="hidden sm:inline">Жалоба</span>
                  </a>
                </div>

                {isExp && post.replies.length > 0 && (
                  <div className="bg-slate-50 dark:bg-[#121d21] border-t border-slate-100 dark:border-slate-800 p-3 sm:p-4 flex flex-col gap-3">
                    {post.replies.map((r: any) => (
                      <div key={r.id} className="text-sm pl-3 border-l-2 border-slate-300 dark:border-slate-700">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-slate-700 dark:text-slate-300 text-xs">{r.nickname || "Аноним"}</span>
                          <span className="text-[10px] text-slate-400">{new Date(r.created_at).toLocaleString("ru-RU")}</span>
                        </div>
                        <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{renderContent(r.content)}</div>
                        <RenderMedia url={r.image_url} />
                      </div>
                    ))}
                    <div className="mt-2 text-center">
                      <a href={`/board/${post.board_slug}#post-${post.id}`} className="inline-block text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline bg-blue-50 dark:bg-slate-800 px-4 py-2 rounded-full">Ответить в треде</a>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
