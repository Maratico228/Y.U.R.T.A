"use client";

import { useState, useEffect, useRef } from "react";
import { getSupabase } from "@/lib/supabase";
import { Turnstile } from "@marsidev/react-turnstile";

function Icon({ d, className = "w-4 h-4" }: { d: React.ReactNode; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {d}
    </svg>
  );
}

const IC = {
  key: <><circle cx="7.5" cy="15.5" r="5.5" /><path d="m21 2-9.6 9.6" /><path d="m15.5 7.5 3 3L22 7l-3-3" /></>,
  pen: <><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></>,
  trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></>,
  check: <path d="M20 6 9 17l-5-5" />,
  copy: <><rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></>,
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>,
  arrow: <path d="m9 18 6-6-6-6" />,
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
};

export default function TitlesPage() {
  const [isDark, setIsDark] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [verifyStatus, setVerifyStatus] = useState<string | null>(null);
  const [allTitles, setAllTitles] = useState<any[]>([]);
  const [ownedTitles, setOwnedTitles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHowto, setShowHowto] = useState(true);

  // капча для создания анонимной сессии
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaTokenRef = useRef<string | null>(null);
  const turnstileRef = useRef<any>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== "light") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else setIsDark(false);
    checkAuth();
  }, []);

  // === получить валидную сессию, создав её через капчу при необходимости ===
  const getValidSession = async (): Promise<any> => {
    const supabase = getSupabase();
    let { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      const token = captchaTokenRef.current;
      if (!token) throw new Error("Пройдите капчу, чтобы войти");
      const { data, error } = await supabase.auth.signInAnonymously({ options: { captchaToken: token } });
      if (error || !data.session) throw new Error("Не удалось войти: " + (error?.message || "капча не пройдена"));
      session = data.session;
      setUserId(session.user.id);
    } else {
      setUserId(session.user.id);
    }
    return session;
  };

  const authFetch = async (url: string, body: any = {}) => {
    const session = await getValidSession();
    return fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(body),
    });
  };

  const loadTitles = async (uid: string) => {
    const supabase = getSupabase();
    const { data: titles } = await supabase.from("titles").select("*").order("id");
    setAllTitles(titles || []);
    const { data: owned } = await supabase
      .from("user_titles")
      .select("title_id, is_active, titles(*)")
      .eq("user_id", uid);
    setOwnedTitles((owned || []).map((o: any) => ({ ...o.titles, is_active: o.is_active })));
  };

  const checkAuth = async () => {
    try {
      const supabase = getSupabase();
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const uid = session.user.id;
        setUserId(uid);
        const savedPwd = localStorage.getItem(`title_pwd_${uid}`);
        if (savedPwd) setPassword(savedPwd);
        await loadTitles(uid);
      }
      // если сессии нет — не падаем, просто ждём капчу (Turnstile виден на странице)
    } catch (e) {
      console.error("checkAuth error:", e);
    } finally {
      setLoading(false);
    }
  };

  const generatePassword = async () => {
    setError(null);
    setGenerating(true);
    try {
      await getValidSession(); // гарантирует сессию (создаст через капчу)
      const res = await authFetch("/api/generate-title-password", {});
      const result = await res.json();
      if (!res.ok) {
        if (res.status === 400) setVerifyStatus("Пароль уже существует. Используй поле «Активация» ниже.");
        else setError(result.error || "Ошибка генерации");
      } else {
        const pwd = result.password;
        setPassword(pwd);
        localStorage.setItem(`title_pwd_${userId!}`, pwd);
        setVerifyStatus("✓ Пароль сгенерирован! Сохрани его.");
      }
    } catch (e: any) {
      setError(e?.message || "Сетевая ошибка");
    } finally {
      setGenerating(false);
      setTimeout(() => setVerifyStatus(null), 4000);
    }
  };

  const copyPassword = () => {
    if (!password) return;
    navigator.clipboard.writeText(password).then(() => {
      setVerifyStatus("✓ Скопировано!");
      setTimeout(() => setVerifyStatus(null), 2000);
    });
  };

  const verifyPassword = async () => {
    if (!passwordInput.trim() || verifying) return;
    setVerifying(true);
    setVerifyStatus("Проверка...");
    try {
      const res = await authFetch("/api/verify-title-password", { password: passwordInput.trim() });
      const result = await res.json();
      if (res.ok) {
        const res2 = await authFetch("/api/check-titles", {});
        const result2 = await res2.json();
        const newCount = result2.titles?.length || 0;
        await loadTitles(userId!);
        setPasswordInput("");
        setVerifyStatus(newCount > 0 ? `✓ Пароль верный! Получено новых титулов: ${newCount}` : "✓ Пароль верный! Новых титулов пока нет.");
      } else {
        setVerifyStatus(result.error || "Неверный пароль");
      }
    } catch (e: any) {
      setVerifyStatus(e?.message || "Сетевая ошибка");
    } finally {
      setVerifying(false);
      setTimeout(() => setVerifyStatus(null), 5000);
    }
  };

const toggleTitle = async (titleId: number) => {
  if (!userId) return;
  const title = ownedTitles.find(t => t.id === titleId);
  if (!title) return;
  const newActive = !title.is_active;
  const activeCount = ownedTitles.filter(t => t.is_active).length;
  if (newActive && activeCount >= 3) {
    setError("Максимум 3 активных титула. Сначала деактивируй другой.");
    setTimeout(() => setError(null), 3000);
    return;
  }
  try {
    const res = await authFetch("/api/toggle-title", { titleId, isActive: newActive });
    const result = await res.json();
    if (!res.ok) {
      setError(result.error || "Ошибка");
      setTimeout(() => setError(null), 3000);
      return;
    }
    // Оптимистичное обновление
    setOwnedTitles(prev => prev.map(t => t.id === titleId ? { ...t, is_active: newActive } : t));
  } catch (e: any) {
    setError(e?.message || "Ошибка сети");
    setTimeout(() => setError(null), 3000);
  }
};

  const rarityColors = {
    common: { bg: "bg-gray-100 dark:bg-gray-900", border: "border-gray-300 dark:border-gray-700", text: "text-gray-600 dark:text-gray-400" },
    rare: { bg: "bg-blue-100 dark:bg-blue-900/30", border: "border-blue-300 dark:border-blue-700", text: "text-blue-600 dark:text-blue-400" },
    epic: { bg: "bg-purple-100 dark:bg-purple-900/30", border: "border-purple-300 dark:border-purple-700", text: "text-purple-600 dark:text-purple-400" },
    legendary: { bg: "bg-yellow-100 dark:bg-yellow-900/30", border: "border-yellow-300 dark:border-yellow-700", text: "text-yellow-600 dark:text-yellow-400" },
  };

  const steps = [
    { icon: IC.key, title: "Сгенерируй пароль", text: "Нажми кнопку ниже. Пароль создаётся один раз — сохрани его в заметках или в Telegram себе. Восстановить нельзя." },
    { icon: IC.pen, title: "Пиши посты и ответы", text: "Титулы начисляются автоматически за активность: первый пост, 10 ответов, ночной пост, аудио, картинка и т.д." },
    { icon: IC.check, title: "Активируй титулы паролем", text: "Вернись сюда, вставь пароль в поле «Проверить пароль» и нажми Проверить. Сервер сверит его с твоим аккаунтом и выдаст новые титулы." },
    { icon: IC.trophy, title: "Выбери до 3 активных", text: "Из полученных титулов можно показать рядом с ником максимум 3. Жми «Активировать» / «Деактивировать» на карточках." },
    { icon: IC.shield, title: "Быстрая активация при постинге", text: "В форме создания поста есть кнопка с кубком 🏆. Скопируй пароль в буфер и нажми её — титулы установятся без перехода сюда." },
  ];

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 dark:bg-[#0b141a] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 dark:bg-[#0b141a] text-slate-900 dark:text-slate-200 font-sans pb-20">
      <header className="bg-white dark:bg-[#1a282d] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between px-3 sm:px-4 py-2.5">
          <a href="/" className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" style={{ height: "34px", width: "auto" }} className="dark:brightness-0 dark:invert" />
            <span className="font-black uppercase tracking-wider">Титулы</span>
          </a>
          <a href="/" className="text-sm font-bold text-blue-700 dark:text-blue-400 hover:underline">← На главную</a>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 mb-8 overflow-hidden">
          <button
            onClick={() => setShowHowto(!showHowto)}
            className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
          >
            <span className="flex items-center gap-2 font-bold text-lg">
              <Icon d={IC.info} className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Как работают титулы
            </span>
            <Icon d={IC.arrow} className={`w-5 h-5 text-slate-400 transition-transform ${showHowto ? "rotate-90" : ""}`} />
          </button>
          {showHowto && (
            <div className="px-5 pb-5 border-t border-slate-200 dark:border-slate-800 pt-4">
              <ol className="flex flex-col gap-4">
                {steps.map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <div className="shrink-0 w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 flex items-center justify-center font-black text-sm">
                      {i + 1}
                    </div>
                    <div>
                      <h3 className="font-bold flex items-center gap-2">
                        <Icon d={s.icon} className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                        {s.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-300 flex gap-2">
                <Icon d={IC.shield} className="w-5 h-5 shrink-0 mt-0.5" />
                <p>
                  Пароль привязан к твоей анонимной сессии. Если ты очистишь cookies/данные сайта, сессия сменится — и старый пароль не подойдёт к новой. Поэтому сохрани пароль и не чисти данные браузера на этом сайте.
                </p>
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-6">
            <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
              <Icon d={IC.key} className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              Новый пароль
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              {password ? "Пароль уже сгенерирован. Повторная генерация не нужна." : "Пароль создаётся один раз и не восстанавливается. Сохрани его!"}
            </p>

            {password ? (
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg font-mono text-sm break-all select-all">
                  {password}
                </code>
                <button
                  onClick={copyPassword}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-lg font-bold text-sm transition flex items-center gap-1.5"
                >
                  <Icon d={IC.copy} className="w-4 h-4" /> Копировать
                </button>
              </div>
            ) : (
              <button
                onClick={generatePassword}
                disabled={generating}
                className="px-6 py-3 bg-blue-700 hover:bg-blue-600 disabled:bg-slate-400 text-white rounded-lg font-bold transition"
              >
                {generating ? "Генерация..." : "Сгенерировать пароль"}
              </button>
            )}
          </div>

          <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-6">
            <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
              <Icon d={IC.check} className="w-5 h-5 text-green-600 dark:text-green-400" />
              Активация титулов
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              Вставь свой пароль и нажми «Проверить». Сервер сверит его с твоим аккаунтом и выдаст все заработанные титулы.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") verifyPassword(); }}
                placeholder="Вставь пароль сюда..."
                className="flex-1 border border-slate-300 dark:border-slate-700 bg-transparent rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={verifyPassword}
                disabled={!passwordInput.trim() || verifying}
                className="px-5 py-2 bg-green-700 hover:bg-green-600 disabled:bg-slate-400 text-white rounded-lg font-bold text-sm transition"
              >
                {verifying ? "..." : "Проверить"}
              </button>
            </div>
          </div>

          {/* Капча для входа — видна всегда, чтобы сессия создалась при первом действии */}
          <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-4 mb-6 flex flex-col items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {userId ? "✓ Ты вошёл анонимно" : "Пройди капчу, чтобы войти"}
            </span>
            <Turnstile
              ref={turnstileRef}
              siteKey="0x4AAAAAAF9rxOxsJCAeQlCH"
              options={{ theme: isDark ? "dark" : "light", language: "ru" }}
              onSuccess={(token) => { captchaTokenRef.current = token; setCaptchaToken(token); }}
              onError={() => setError("Капча не загрузилась. Обновите страницу.")}
            />
          </div>

          {verifyStatus && (
            <div className={`rounded-lg p-3 mb-6 text-sm font-medium ${
              verifyStatus.startsWith("✓") ? "bg-green-100 dark:bg-green-900/30 border border-green-300 dark:border-green-800 text-green-700 dark:text-green-400"
              : verifyStatus.includes("Неверный") || verifyStatus.includes("Ошибка") ? "bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400"
              : "bg-blue-100 dark:bg-blue-900/30 border border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-400"
            }`}>
              {verifyStatus}
            </div>
          )}
          {error && (
            <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-400 rounded-lg p-3 mb-6 text-sm">
              {error}
            </div>
          )}

          <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-8">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Icon d={IC.trophy} className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              Твой прогресс
            </h2>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-600 dark:text-slate-400">Получено титулов</span>
                <span className="text-sm font-bold">{ownedTitles.length} / {allTitles.length}</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all"
                  style={{ width: `${allTitles.length > 0 ? (ownedTitles.length / allTitles.length) * 100 : 0}%` }}
                />
              </div>
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              Активных титулов: <span className="font-bold text-blue-600 dark:text-blue-400">{ownedTitles.filter(t => t.is_active).length} / 3</span>
            </div>
          </div>

          <h2 className="text-2xl font-black mb-4">Полученные титулы ({ownedTitles.length})</h2>
          {ownedTitles.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400 mb-8">Пока нет титулов. Пиши посты и ответы!</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {ownedTitles.map((t: any) => {
                const colors = rarityColors[t.rarity as keyof typeof rarityColors];
                return (
                  <div key={t.id} className={`${colors.bg} ${colors.border} border rounded-xl p-4`}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold flex items-center gap-1.5">
                        <Icon d={IC.star} className="w-4 h-4" /> {t.name}
                      </h3>
                      <span className={`text-xs font-bold uppercase ${colors.text}`}>{t.rarity}</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{t.description}</p>
                    <button
                      onClick={() => toggleTitle(t.id)}
                      className={`w-full px-3 py-2 rounded-lg text-xs font-bold transition ${
                        t.is_active ? "bg-green-600 hover:bg-green-700 text-white" : "bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {t.is_active ? "✓ Активен" : "Активировать"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <h2 className="text-2xl font-black mb-4">Все титулы</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {allTitles.map((t: any) => {
              const colors = rarityColors[t.rarity as keyof typeof rarityColors];
              const owned = ownedTitles.some((o: any) => o.id === t.id);
              return (
                <div key={t.id} className={`${colors.bg} ${colors.border} border rounded-xl p-4 ${!owned ? "opacity-50" : ""}`}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold flex items-center gap-1.5">
                      <Icon d={IC.star} className="w-4 h-4" /> {t.name}
                    </h3>
                    <span className={`text-xs font-bold uppercase ${colors.text}`}>{t.rarity}</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{t.description}</p>
                  {owned && <span className="text-xs text-green-600 dark:text-green-400 font-bold mt-2 block">✓ Получен</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
