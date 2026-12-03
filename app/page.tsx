"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";
import { boardBySlug } from "@/lib/boards";
import Sidebar from "@/components/Sidebar";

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
  "Добавлены новые доски: признания, геймдев, ретро, визуальные новеллы, железо, наука, еда, путешествия и другие. Разделы ЮГУ вынесены в отдельную группу в боковой панели — писать туда можно как раньше.";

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
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== "light") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else { document.documentElement.classList.remove("dark"); setIsDark(false); }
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
    f = f.replace(/&gt;&gt;(\d+)/g, (_m, id) => {
      const targetPost = posts.find((p: any) => p.id === parseInt(id));
      const targetSlug = targetPost?.board_slug || "general";
      return `<a href="/board/${targetSlug}/${id}" class="text-blue-700 dark:text-blue-400 hover:underline font-bold">>>${id}</a>`;
    });
    PNG_EMOJIS.forEach((n) => { f = f.split(`:${n}:`).join(`<img src="/emojis/${n}.png" alt="${n}" class="inline-block w-5 h-5 mx-1 align-text-bottom dark:brightness-0 dark:invert" onerror="this.style
