"use client";

import { useState, useEffect } from "react";

const P = {
  check: <path d="M20 6 9 17l-5-5" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
  warn: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></>,
  mail: <><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>,
  book: <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />,
};

function I({ d, className = "w-4 h-4", fill = false }: { d: React.ReactNode; className?: string; fill?: boolean }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"}
      stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {d}
    </svg>
  );
}

export default function Rules() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  return (
    <main className="min-h-screen bg-slate-100 dark:bg-[#0b141a] text-slate-900 dark:text-slate-200 pb-20 font-sans">
      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 py-4 px-4 shadow-sm mb-8 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <a href="/">
            <img src="/logo.png" alt="Logo" style={{ height: "40px", width: "auto" }} className="dark:brightness-0 dark:invert" />
          </a>
          <a href="/" className="text-blue-700 dark:text-blue-400 hover:underline font-medium">На главную</a>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-2">Правила Юрты</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-8">Кратко и по делу</p>

        <div className="bg-white dark:bg-[#1a282d] p-6 md:p-8 rounded-lg border border-slate-200 dark:border-slate-800 space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed">

          <section>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-3">
              <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"><I d={P.check} className="w-4 h-4" /></span>
              Что можно
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Обсуждать учёбу, мемы, игры, музыку, кино, жизнь и прочие темы в подходящих разделах.</li>
              <li>Делиться картинками, видео и аудио.</li>
              <li>Анонимно задавать вопросы и получать помощь.</li>
              <li>Отвечать на чужие посты через <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded">&gt;&gt;номер</code>.</li>
              <li>Жаловаться на нарушителей через иконку треугольника.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-3">
              <span className="bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"><I d={P.x} className="w-4 h-4" /></span>
              Что строго запрещено
            </h2>
            <ul className="list-disc pl-5 space-y-1 text-red-600 dark:text-red-400 font-medium">
              <li>Доксинг — публикация реальных имён, адресов, телефонов, соцсетей без согласия.</li>
              <li>Травля, угрозы, разжигание конфликтов, призывы к насилию.</li>
              <li>NSFW-контент: порнография, шок-контент, gore.</li>
              <li>Спам, навязчивая реклама.</li>
              <li>Публикация чужих работ без указания автора.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-3">
              <span className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"><I d={P.shield} className="w-4 h-4" /></span>
              Анонимность и данные
            </h2>
            <p className="mb-2">Юрта не собирает ваши личные данные. Посты хранятся без привязки к личности. Ни email, ни IP, ни имя не сохраняются в открытом виде.</p>
            <p>Капча Cloudflare нужна только для защиты от ботов и не передаёт нам данные о вашей личности.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-3">
              <span className="bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"><I d={P.warn} className="w-4 h-4" /></span>
              Модерация
            </h2>
            <p className="mb-2">Нарушения удаляются вручную. Если вы увидели пост, нарушающий правила, нажмите иконку <b>Жалоба</b>. Письмо уйдёт администратору.</p>
            <p>Повторные нарушения ведут к блокировке возможности писать посты с вашего IP.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-3">
              <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"><I d={P.book} className="w-4 h-4" /></span>
              Разделы
            </h2>
            <p className="mb-2">Юрта делится на 4 группы досок:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><b>Общие</b> — /general/, /conf/, /flood/ — для всего, что не влезло в тематику.</li>
              <li><b>Интересы</b> — геймдев, ретро, VN, музыка, арт, кино, аниме и др. — по теме раздела.</li>
              <li><b>Жизнь</b> — спорт, еда, путешествия, животные, деньги — бытовые темы.</li>
              <li><b>ЮГУ</b> — доски высших школ ЮГУ (сайт больше не привязан к ЮГУ, но возможность писать в университетских разделах осталась). .</li>
            </ul>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Пост не по теме раздела может быть удалён без предупреждения.</p>
          </section>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-700 text-center">
            <p className="font-bold text-lg mb-2">Юрта - это место для своих. Уважайте друг друга.</p>
            <a href="mailto:officialyurta@gmail.com" className="inline-flex items-center gap-2 text-sm text-blue-700 dark:text-blue-400 hover:underline">
              <I d={P.mail} className="w-4 h-4" />officialyurta@gmail.com
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
