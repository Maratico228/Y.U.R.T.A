"use client";

import { useEffect, useState } from "react";

interface TitleToastProps {
  titles: Array<{ name: string; rarity: string; color: string }>;
  onClose: () => void;
}

export default function TitleToast({ titles, onClose }: TitleToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const rarityGradients = {
    common: "from-gray-600 to-gray-800",
    rare: "from-blue-600 to-blue-800",
    epic: "from-purple-600 to-purple-800",
    legendary: "from-yellow-600 to-yellow-800",
  };

  return (
    <div
      className={`fixed top-20 right-4 z-[100] transition-all duration-300 ${
        visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full"
      }`}
    >
      <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl p-4 max-w-sm">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6 text-white"
            >
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-slate-900 dark:text-white mb-1">
              {titles.length === 1 ? "Новый титул!" : `Получено титулов: ${titles.length}!`}
            </h3>
            <div className="flex flex-col gap-1">
              {titles.map((t, i) => (
                <div
                  key={i}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gradient-to-r ${
                    rarityGradients[t.rarity as keyof typeof rarityGradients]
                  } text-white text-xs font-bold shadow-md`}
                >
                  <span>{t.name}</span>
                  <span className="text-[10px] uppercase opacity-75">{t.rarity}</span>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={() => {
              setVisible(false);
              setTimeout(onClose, 300);
            }}
            className="shrink-0 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 text-slate-400"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
          <a
            href="/titles"
            className="block text-center text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Посмотреть свои титулы →
          </a>
        </div>
      </div>
    </div>
  );
}
