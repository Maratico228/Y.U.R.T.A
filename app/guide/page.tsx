"use client";

import { useState, useEffect, useRef } from "react";

const P = {
  arrowLeft: <path d="M19 12H5M12 19l-7-7 7-7" />,
  home: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></>,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  dots: <><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/></>,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  plus: <path d="M12 5v14M5 12h14" />,
  image: <><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></>,
  reply: <path d="M9 17 4 12l5-5M20 18v-2a4 4 0 0 0-4-4H4" />,
  share: <><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></>,
  warn: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
  search: <><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></>,
  check: <path d="M20 6 9 17l-5-5" />,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
  music: <><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></>,
  smile: <><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></>,
};

function I({ d, className = "w-5 h-5", fill = false }: { d: React.ReactNode; className?: string; fill?: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {d}
    </svg>
  );
}

export default function GuidePage() {
  const [isDark, setIsDark] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== "light") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else { document.documentElement.classList.remove("dark"); setIsDark(false); }
  }, []);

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

  return (
    <main className="min-h-screen bg-slate-100 dark:bg-[#0b141a] text-slate-900 dark:text-slate-200 font-sans pb-20">
      {/* Шапка */}
      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 px-3 sm:px-4 py-2.5">
          <div className="flex items-center gap-2">
            <a href="/" className="flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg transition">
              <I d={P.arrowLeft} className="w-4 h-4" />
              <span className="hidden sm:inline">Назад</span>
            </a>
            <a href="/" className="flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-2 rounded-lg transition">
              <I d={P.home} className="w-4 h-4" />
              <span className="hidden sm:inline">Главная</span>
            </a>
          </div>

          <div className="relative" ref={menuRef}>
            <button onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-[#121d21] text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition"
              aria-label="Меню">
              <I d={menuOpen ? P.close : P.dots} className="w-5 h-5" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1a282d] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl p-2 z-50 flex flex-col gap-1">
                <button onClick={() => { toggleTheme(); setMenuOpen(false); }} className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-left">
                  <I d={isDark ? P.sun : P.moon} className="w-4 h-4" />{isDark ? "Светлая тема" : "Тёмная тема"}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Контент */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl sm:text-4xl font-black mb-2 uppercase">Как пользоваться Юртой?</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-8">Краткое руководство для новичков</p>

        {/* Шаг 1 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-3 flex items-center gap-3">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0">1</span>
            Что такое Юрта
          </h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
            Юрта — это анонимная платформа. Здесь можно общаться и обмениваться информацией не проходя регистрацию.
          </p>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            Сайт разделён на тематические разделы (доски). Каждая доска посвящена своей теме: от общих разговоров до конкретных интересов.
          </p>
        </section>

        {/* Шаг 2 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-3 flex items-center gap-3">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0">2</span>
            Как создать тред
          </h2>
          <ol className="list-decimal pl-5 space-y-2 text-slate-700 dark:text-slate-300">
            <li>Выберите доску, которая подходит по теме. Например, мемы — в <code className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm">/flood/</code>, музыку — в <code className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm">/music/</code>.</li>
            <li>Нажмите кнопку <strong>«Создать новый тред»</strong> (большая синяя кнопка).</li>
            <li>Введите текст сообщения. Ник писать необязательно, по умолчанию вы будете «Аноним».</li>
            <li>При желании прикрепите файл, картинку, видео или аудио.</li>
            <li>Нажмите <strong>«Я не робот»</strong> и пройдите капчу.</li>
            <li>Нажмите <strong>«Отправить»</strong>.</li>
          </ol>
        </section>

        {/* Шаг 3 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-3 flex items-center gap-3">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0">3</span>
            Как ответить в треде?
          </h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
            Есть два способа:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-slate-700 dark:text-slate-300">
            <li><strong>Кнопка «Ответить в тред»</strong> внизу каждого треда — откроет форму ответа прямо на странице доски.</li>
            <li><strong>Кнопка «Ответить»</strong> под конкретным ответом — автоматически добавит ссылку <code className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-sm">&gt;&gt;номер</code> на этот пост.</li>
          </ul>
        </section>

        {/* Шаг 4 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-3 flex items-center gap-3">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0">4</span>
            Форматирование и смайлы
          </h2>
          <div className="bg-slate-50 dark:bg-[#121d21] p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3">
            <div>
              <p className="font-bold text-sm mb-1">Ссылки на другие посты</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Напишите <code className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded">&gt;&gt;123</code> — получится кликабельная ссылка на пост №123.</p>
            </div>
            <div>
              <p className="font-bold text-sm mb-1">Текстовые смайлы (kaomoji)</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Вставьте любой из списка: <span className="font-mono text-xs">( ͡° ͜ʖ ͡°)</span>, <span className="font-mono text-xs">¯\_(ツ)_/¯</span>, <span className="font-mono text-xs">(╯°□°)╯︵ ┻━┻</span> и другие. Они подсветятся синим.</p>
            </div>
            <div>
              <p className="font-bold text-sm mb-1">PNG-смайлы</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Нажмите кнопку <strong>«Показать смайлы»</strong> в форме и выберите картинку. В текст вставится код вида <code className="bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded">:smile:</code>, который превратится в иконку.</p>
            </div>
          </div>
        </section>

        {/* Шаг 5 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-3 flex items-center gap-3">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0">5</span>
            Медиафайлы
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="bg-slate-50 dark:bg-[#121d21] p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              <I d={P.image} className="w-6 h-6 text-blue-600 mb-2" />
              <p className="font-bold text-sm mb-1">Картинки</p>
              <p className="text-xs text-slate-500">JPG, PNG, GIF, WEBP. Максимум 5 МБ. Автоматически сжимаются.</p>
            </div>
            <div className="bg-slate-50 dark:bg-[#121d21] p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              <I d={P.music} className="w-6 h-6 text-emerald-600 mb-2" />
              <p className="font-bold text-sm mb-1">Аудио</p>
              <p className="text-xs text-slate-500">MP3, WAV, OGG, M4A. Максимум 15 МБ. Встроенный плеер.</p>
            </div>
            <div className="bg-slate-50 dark:bg-[#121d21] p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-red-600 mb-2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
              <p className="font-bold text-sm mb-1">Видео</p>
              <p className="text-xs text-slate-500">MP4, WEBM, MOV. Максимум 10 МБ. Встроенный плеер.</p>
            </div>
          </div>
        </section>

        {/* Шаг 6 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-3 flex items-center gap-3">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0">6</span>
            Спойлеры
          </h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
            Если прикрепляете файл, но не хотите, чтобы его видели сразу — поставьте галочку <strong>«Спойлер»</strong>. Файл будет скрыт под плашкой, и пользователь должен будет нажать, чтобы открыть.
          </p>
        </section>

        {/* Шаг 7 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-3 flex items-center gap-3">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0">7</span>
            Поделиться постом
          </h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
            Нажмите кнопку <strong>«Поделиться»</strong> под постом. В буфер обмена скопируется готовый текст с превью поста, автором, разделом и ссылкой. Идеально для публикации в соцсетях.
          </p>
          <div className="bg-slate-50 dark:bg-[#121d21] p-3 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-600 dark:text-slate-400">
            Текст поста...<br/>
            <br/>
            Аноним | /flood/ | 25.11.2026<br/>
            <br/>
            Читать полностью: https://y-u-r-t-a.ru/board/flood/123
          </div>
        </section>

        {/* Шаг 8 */}
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-3 flex items-center gap-3">
            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0">8</span>
            Жалобы
          </h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            Увидели спам, оскорбления или личные данные? Нажмите иконку треугольника <I d={P.warn} className="w-4 h-4 inline-block mx-1" /> <strong>«Жалоба»</strong> — откроется почтовый клиент с готовым письмом админу. Жалоба будет рассмотрена и меры будут приняты.
          </p>
        </section>

        {/* Финал */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-700 text-center">
          <p className="font-bold text-lg mb-2">Всё просто. Пишите, делитесь, общайтесь.</p>
          <p className="text-sm text-slate-500">Юрта - место для своих. Добро пожаловать!</p>
        </div>
      </div>
    </main>
  );
}
