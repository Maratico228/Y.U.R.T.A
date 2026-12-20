"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";
import { boardBySlug } from "@/lib/boards";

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

const P = {
  arrowLeft: <path d="M19 12H5M12 19l-7-7 7-7" />,
  home: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></>,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  dots: <><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/></>,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  share: <><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="15" x2="12" y2="3" /></>,
  warn: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  file: <><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></>,
  play: <polygon points="6 3 20 12 6 21 6 3" />,
  pause: <><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>,
  vol: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" /></>,
  mute: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><line x1="22" y1="9" x2="16" y2="15" /><line x1="16" y1="9" x2="22" y2="15" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></>,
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

// Компонент отображения титулов
function TitleBadges({ titles }: { titles: Array<{ id: number; name: string; rarity: string; color: string; description: string }> }) {
  if (!titles || titles.length === 0) return null;

  const rarityStyles: Record<string, string> = {
    common: "bg-gray-100 dark:bg-gray-900/50 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-700",
    rare: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-700",
    epic: "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-300 dark:border-purple-700",
    legendary: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700",
  };

  return (
    <div className="flex flex-wrap gap-1 ml-1">
      {titles.map((t) => (
        <span
          key={t.id}
          title={t.description}
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border ${rarityStyles[t.rarity] || rarityStyles.common}`}
        >
          <I d={P.trophy} className="w-2.5 h-2.5" />
          {t.name}
        </span>
      ))}
    </div>
  );
}

export default function PostPage({ params }: { params: { slug: string; postId: string } }) {
  const [isDark, setIsDark] = useState(true);
  const [post, setPost] = useState<any>(null);
  const [replies, setReplies] = useState<any[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [titlesMap, setTitlesMap] = useState<Record<string, any[]>>({});
  const menuRef = useRef<HTMLDivElement>(null);

  const postId = parseInt(params.postId);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== "light") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else { document.documentElement.classList.remove("dark"); setIsDark(false); }
    fetchPost();
  }, [params.slug, params.postId]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const toggleTheme = () => {
    if (isDark) { document.documentElement.classList.remove("dark"); localStorage.setItem("theme", "light"); setIsDark(false); }
    else { document.documentElement.classList.add("dark"); localStorage.setItem("theme", "dark"); setIsDark(true); }
  };

  const fetchPost = async () => {
    const supabase = getSupabase();
    const { data: postData } = await supabase.from("posts").select("*").eq("id", postId).single();
    if (postData) {
      setPost(postData);
      const { data: allPosts } = await supabase.from("posts").select("*").eq("board_slug", params.slug);
      if (allPosts) {
        const allReplies: any[] = [];
        const queue = [postId];
        while (queue.length > 0) {
          const currentId = queue.shift();
          const children = allPosts.filter((p: any) => p.parent_id === currentId);
          allReplies.push(...children);
          queue.push(...children.map((c: any) => c.id));
        }
        allReplies.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        setReplies(allReplies);

        // Собираем все уникальные user_id
        const allUserIds = new Set<string>();
        if (postData.user_id) allUserIds.add(postData.user_id);
        allReplies.forEach((r: any) => { if (r.user_id) allUserIds.add(r.user_id); });

        // Загружаем титулы для всех пользователей
        if (allUserIds.size > 0) {
          const { data: userTitles } = await supabase
            .from("user_titles")
            .select("user_id, title_id, titles(*)")
            .in("user_id", Array.from(allUserIds))
            .eq("is_active", true);

          const map: Record<string, any[]> = {};
          (userTitles || []).forEach((ut: any) => {
            if (ut.titles) {
              if (!map[ut.user_id]) map[ut.user_id] = [];
              map[ut.user_id].push(ut.titles);
            }
          });
          setTitlesMap(map);
        }
      }
    }
  };

  const handleShare = () => {
    if (!post) return;
    const text = post.content || "";
    const truncatedText = text.length > 300 ? text.substring(0, 300) + "..." : text;
    const author = post.nickname || "Аноним";
    const board = post.board_slug;
    const date = new Date(post.created_at).toLocaleDateString("ru-RU");
    const url = `https://y-u-r-t-a.ru/board/${board}/${post.id}`;

    const shareText = `💬 ${truncatedText}\n\n👤 ${author} | 📁 /${board}/ | 📅 ${date}\n\n🔗 Читать полностью: ${url}`;

    navigator.clipboard.writeText(shareText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const allPostsInThread = post ? [post, ...replies] : [];

  const renderContent = (text: string) => {
    if (!text) return null;
    let f = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    f = f.replace(/&gt;&gt;(\d+)/g, (_m, idStr) => {
      const targetId = parseInt(idStr);
      const targetPost = allPostsInThread.find((p: any) => p.id === targetId);
      if (!targetPost) return `<span class="text-slate-400">>>${idStr}</span>`;
      const isRoot = targetPost.parent_id === null;
      if (isRoot) {
        return `<a href="/board/${params.slug}/${targetId}" class="text-blue-700 dark:text-blue-400 hover:underline font-bold">>>${idStr}</a>`;
      } else {
        return `<a href="/board/${params.slug}/${post.id}#post-${targetId}" class="text-blue-700 dark:text-blue-400 hover:underline font-bold">>>${idStr}</a>`;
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

  if (!post) {
    return (
      <main className="min-h-screen bg-slate-100 dark:bg-[#0b141a] text-slate-900 dark:text-slate-200 font-sans flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-slate-500">Загрузка...</p>
        </div>
      </main>
    );
  }

  const postTitles = post.user_id ? (titlesMap[post.user_id] || []) : [];

  return (
    <main className="min-h-screen bg-slate-100 dark:bg-[#0b141a] text-slate-900 dark:text-slate-200 font-sans">
      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
          <div className="flex items-center gap-2">
            <a href={`/board/${params.slug}`} className="flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg transition">
              <I d={P.arrowLeft} className="w-4 h-4" />
              <span className="hidden sm:inline">В раздел</span>
            </a>
            <a href="/" className="flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg transition">
              <I d={P.home} className="w-4 h-4" />
              <span className="hidden sm:inline">На главную</span>
            </a>
          </div>

          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
              aria-label="Ещё">
              <I d={menuOpen ? P.close : P.dots} className="w-5 h-5" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a282d] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-2 z-50 flex flex-col gap-1">
                <a href="/chat" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800">
                  <I d={P.chat} className="w-4 h-4" />Анон-чат
                </a>
                <a href="/titles" className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800">
                  <I d={P.trophy} className="w-4 h-4" />Титулы
                </a>
                <button onClick={() => { toggleTheme(); setMenuOpen(false); }} className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left">
                  <I d={isDark ? P.sun : P.moon} className="w-4 h-4" />{isDark ? "Светлая тема" : "Тёмная тема"}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-2 sm:px-4 py-5">
        <article className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 sm:p-6">
            <div className="flex items-center gap-2 text-sm text-slate-500 mb-3 flex-wrap">
              <a href={`/board/${post.board_slug}`} className="font-bold text-blue-700 dark:text-blue-400 hover:underline">/{post.board_slug}/</a>
              <span>·</span>
              <span>{new Date(post.created_at).toLocaleString("ru-RU")}</span>
              <span>·</span>
              <span className="text-blue-600 dark:text-blue-400">{post.nickname || "Аноним"}</span>
              <TitleBadges titles={postTitles} />
              <span className="ml-auto text-xs">№{post.id}</span>
            </div>

            <div className="text-base text-slate-900 dark:text-white leading-relaxed whitespace-pre-wrap mb-4">
              {renderContent(post.content)}
            </div>

            <RenderMedia url={post.image_url} />
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center gap-2">
            <button onClick={handleShare}
              className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-1.5 rounded-lg transition">
              <I d={copied ? P.check : P.share} className="w-4 h-4" />
              <span>{copied ? "Скопировано!" : "Поделиться"}</span>
            </button>
            <a href={`mailto:officialyurta@gmail.com?subject=Жалоба на пост №${post.id}&body=Причина: `}
              className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-1.5 rounded-lg transition ml-auto">
              <I d={P.warn} className="w-4 h-4" />Жалоба
            </a>
          </div>
        </article>

        {replies.length > 0 && (
          <div className="mt-6">
            <h2 className="text-lg font-bold mb-4 text-slate-700 dark:text-slate-300">Ответы ({replies.length})</h2>
            <div className="flex flex-col gap-3">
              {replies.map((reply: any) => {
                const replyTitles = reply.user_id ? (titlesMap[reply.user_id] || []) : [];
                return (
                  <article key={reply.id} id={`post-${reply.id}`} className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-4 scroll-mt-20">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2 flex-wrap">
                      <span className="font-bold text-slate-700 dark:text-slate-300">{reply.nickname || "Аноним"}</span>
                      <TitleBadges titles={replyTitles} />
                      <span>·</span>
                      <span>{new Date(reply.created_at).toLocaleString("ru-RU")}</span>
                      <span className="ml-auto">№{reply.id}</span>
                    </div>
                    <div className="text-sm text-slate-900 dark:text-white leading-relaxed whitespace-pre-wrap">
                      {renderContent(reply.content)}
                    </div>
                    <RenderMedia url={reply.image_url} />
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
