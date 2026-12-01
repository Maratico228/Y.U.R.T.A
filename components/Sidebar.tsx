"use client";

import { useState } from "react";
import { BOARDS, GROUPS, type BoardGroup } from "@/lib/boards";

type Counts = Record<string, number>;

export default function Sidebar({ counts }: { counts: Counts }) {
  // ЮГУ свёрнут изначально — как ты просил
  const [open, setOpen] = useState<Record<BoardGroup, boolean>>({
    "Общие": true,
    "Интересы": true,
    "Жизнь": false,
    "ЮГУ": false,
  });
  const [q, setQ] = useState("");

  const toggle = (g: BoardGroup) => setOpen((p) => ({ ...p, [g]: !p[g] }));

  const filtered = q.trim()
    ? BOARDS.filter(
        (b) =>
          b.name.toLowerCase().includes(q.toLowerCase()) ||
          b.slug.toLowerCase().includes(q.toLowerCase())
      )
    : null;

  return (
    <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-3">
      <div className="relative mb-3">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
        </svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Найти доску..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-[#121d21] border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-500" />
      </div>

      {filtered ? (
        <ul className="flex flex-col gap-0.5 max-h-[60vh] overflow-y-auto">
          {filtered.map((b) => <Row key={b.slug} b={b} count={counts[b.slug]} />)}
          {filtered.length === 0 && <li className="text-xs text-slate-400 px-2 py-4 text-center">Ничего не найдено</li>}
        </ul>
      ) : (
        <div className="flex flex-col gap-1 max-h-[60vh] overflow-y-auto pr-1">
          {GROUPS.map((g) => {
            const items = BOARDS.filter((b) => b.group === g);
            const total = items.reduce((s, b) => s + (counts[b.slug] || 0), 0);
            return (
              <div key={g}>
                <button onClick={() => toggle(g)}
                  className="w-full flex items-center justify-between px-2 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{g}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 tabular-nums">{total}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`w-4 h-4 text-slate-400 transition-transform ${open[g] ? "rotate-180" : ""}`}>
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </button>
                {open[g] && (
                  <ul className="flex flex-col gap-0.5 mt-0.5 mb-1">
                    {items.map((b) => <Row key={b.slug} b={b} count={counts[b.slug]} />)}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Row({ b, count }: { b: { name: string; slug: string; desc: string }; count?: number }) {
  return (
    <li>
      <a href={`/board/${b.slug}`}
        className="group flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-500 truncate">/{b.slug}/</span>
          <span className="block text-[11px] text-slate-400 truncate">{b.name}</span>
        </span>
        {!!count && (
          <span className="shrink-0 text-[10px] tabular-nums bg-slate-100 dark:bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded group-hover:bg-blue-100 group-hover:text-blue-600 transition">
            {count}
          </span>
        )}
      </a>
    </li>
  );
}
