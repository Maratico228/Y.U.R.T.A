"use client";

import { useState, useEffect } from "react";
import { getSupabase } from "@/lib/supabase";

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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== "light") { document.documentElement.classList.add("dark"); setIsDark(true); }
    else setIsDark(false);
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      setUserId(session.user.id);
      // Восстанавливаем пароль из localStorage
      const savedPwd = localStorage.getItem(`title_pwd_${session.user.id}`);
      if (savedPwd) setPassword(savedPwd);
      await fetchTitles(session.user.id);
    } else {
      setLoading(false);
    }
  };

  const fetchTitles = async (uid: string) => {
    const supabase = getSupabase();
    const { data: titles } = await supabase.from("titles").select("*").order("id");
    setAllTitles(titles || []);

    const { data: owned } = await supabase
      .from("user_titles")
      .select("title_id, is_active, titles(*)")
      .eq("user_id", uid);
    setOwnedTitles((owned || []).map((o: any) => ({ ...o.titles, is_active: o.is_active })));

    setLoading(false);
  };

  const generatePassword = async () => {
    if (!userId) return;
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-title-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error || "Ошибка");
      } else {
        setPassword(result.password);
        // Сохраняем пароль в localStorage
        localStorage.setItem(`title_pwd_${userId}`, result.password);
      }
    } catch {
      setError("Сетевая ошибка");
    } finally {
      setGenerating(false);
    }
  };

  const copyPassword = () => {
    if (password) {
      navigator.clipboard.writeText(password);
      setVerifyStatus("✓ Скопировано!");
      setTimeout(() => setVerifyStatus(null), 2000);
    }
  };

  const verifyPassword = async () => {
    if (!userId || !passwordInput.trim()) return;
    setVerifyStatus("Проверка...");
    try {
      const res = await fetch("/api/verify-title-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, password: passwordInput.trim() }),
      });
      const result = await res.json();
      if (res.ok) {
        setVerifyStatus("✓ Пароль верный! Титулы активированы.");
        setPasswordInput("");
        await fetchTitles(userId);
      } else {
        setVerifyStatus(result.error || "Неверный пароль");
      }
    } catch {
      setVerifyStatus("Сетевая ошибка");
    }
    setTimeout(() => setVerifyStatus(null), 3000);
  };

  const toggleTitle = async (titleId: number) => {
    if (!userId) return;
    const supabase = getSupabase();
    const title = ownedTitles.find(t => t.id === titleId);
    if (!title) return;

    const newActive = !title.is_active;
    const activeCount = ownedTitles.filter(t => t.is_active).length;

    if (newActive && activeCount >= 3) {
      setError("Максимум 3 активных титула");
      setTimeout(() => setError(null), 3000);
      return;
    }

    await supabase
      .from("user_titles")
      .update({ is_active: newActive })
      .eq("user_id", userId)
      .eq("title_id", titleId);

    await fetchTitles(userId);
  };

  const rarityColors = {
    common: { bg: "bg-gray-100 dark:bg-gray-900", border: "border-gray-300 dark:border-gray-700", text: "text-gray-600 dark:text-gray-400" },
    rare: { bg: "bg-blue-100 dark:bg-blue-900/30", border: "border-blue-300 dark:border-blue-700", text: "text-blue-600 dark:text-blue-400" },
    epic: { bg: "bg-purple-100 dark:bg-purple-900/30", border: "border-purple-300 dark:border-purple-700", text: "text-purple-600 dark:text-purple-400" },
    legendary: { bg: "bg-yellow-100 dark:bg-yellow-900/30", border: "border-yellow-300 dark:border-yellow-700", text: "text-yellow-600 dark:text-yellow-400" },
  };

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
        {!userId ? (
          <div className="text-center py-20">
            <p className="text-lg text-slate-500 mb-4">Нужно войти, чтобы получить титулы</p>
            <a href="/" className="inline-block px-6 py-3 bg-blue-700 hover:bg-blue-600 text-white rounded-lg font-bold transition">
              На главную
            </a>
          </div>
        ) : !password ? (
          /* Экран генерации пароля */
          <div className="max-w-md mx-auto text-center">
            <h1 className="text-3xl font-black mb-4">Получи свой пароль</h1>
            <p className="text-slate-500 dark:text-slate-400 mb-8">
              Пароль нужен для активации титулов. Он генерируется один раз и не восстанавливается.
            </p>
            <button
              onClick={generatePassword}
              disabled={generating}
              className="px-6 py-3 bg-blue-700 hover:bg-blue-600 disabled:bg-slate-400 text-white rounded-lg font-bold transition"
            >
              {generating ? "Генерация..." : "Сгенерировать пароль"}
            </button>
            {error && <p className="text-red-500 mt-4">{error}</p>}
          </div>
        ) : (
          /* Основной экран: пароль + проверка + прогресс + титулы */
          <div>
            {/* Пароль и проверка */}
            <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-8">
              <h2 className="text-xl font-bold mb-2">Твой пароль</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                Сохрани его! Он нужен для активации титулов.
              </p>
              <div className="flex items-center gap-2 mb-4">
                <code className="flex-1 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg font-mono text-sm break-all">
                  {password}
                </code>
                <button
                  onClick={copyPassword}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white rounded-lg font-bold text-sm transition"
                >
                  Копировать
                </button>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
                <h3 className="text-sm font-bold mb-2">Проверить пароль</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  Вставь пароль из буфера обмена, чтобы активировать титулы.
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
                    disabled={!passwordInput.trim()}
                    className="px-4 py-2 bg-green-700 hover:bg-green-600 disabled:bg-slate-400 text-white rounded-lg font-bold text-sm transition"
                  >
                    Проверить
                  </button>
                </div>
                {verifyStatus && (
                  <p className={`text-xs mt-2 ${verifyStatus.startsWith("✓") ? "text-green-600" : "text-red-500"}`}>
                    {verifyStatus}
                  </p>
                )}
              </div>
            </div>

            {/* Прогресс */}
            <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-8">
              <h2 className="text-xl font-bold mb-4">Твой прогресс</h2>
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

            {error && (
              <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-400 rounded-lg p-3 mb-4 text-sm">
                {error}
              </div>
            )}

            {/* Полученные титулы */}
            <h2 className="text-2xl font-black mb-4">Полученные титулы ({ownedTitles.length})</h2>
            {ownedTitles.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 mb-8">Пока нет титулов. Пиши посты!</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {ownedTitles.map((t: any) => {
                  const colors = rarityColors[t.rarity as keyof typeof rarityColors];
                  return (
                    <div key={t.id} className={`${colors.bg} ${colors.border} border rounded-xl p-4`}>
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold">{t.name}</h3>
                        <span className={`text-xs font-bold uppercase ${colors.text}`}>{t.rarity}</span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{t.description}</p>
                      <button
                        onClick={() => toggleTitle(t.id)}
                        className={`w-full px-3 py-2 rounded-lg text-xs font-bold transition ${
                          t.is_active
                            ? "bg-green-600 hover:bg-green-700 text-white"
                            : "bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {t.is_active ? "✓ Активен" : "Активировать"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Все титулы */}
            <h2 className="text-2xl font-black mb-4">Все титулы</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {allTitles.map((t: any) => {
                const colors = rarityColors[t.rarity as keyof typeof rarityColors];
                const owned = ownedTitles.some((o: any) => o.id === t.id);
                return (
                  <div key={t.id} className={`${colors.bg} ${colors.border} border rounded-xl p-4 ${!owned ? "opacity-50" : ""}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold">{t.name}</h3>
                      <span className={`text-xs font-bold uppercase ${colors.text}`}>{t.rarity}</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{t.description}</p>
                    {owned && <span className="text-xs text-green-600 dark:text-green-400 font-bold mt-2 block">✓ Получен</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
