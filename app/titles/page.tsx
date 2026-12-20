"use client";

import { useState, useEffect } from "react";
import { getSupabase } from "@/lib/supabase";

export default function TitlesPage() {
  const [isDark, setIsDark] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [password, setPassword] = useState<string | null>(null);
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

    const { data: pwd } = await supabase
      .from("title_passwords")
      .select("id")
      .eq("user_id", uid)
      .single();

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
      alert("Пароль скопирован! Сохрани его в безопасном месте.");
    }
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
          <a href="/chat" className="text-sm font-bold text-blue-700 dark:text-blue-400 hover:underline">Анон-чат →</a>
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
          <div>
            <div className="bg-white dark:bg-[#1a282d] rounded-xl border border-slate-200 dark:border-slate-800 p-6 mb-8">
              <h2 className="text-xl font-bold mb-2">Твой пароль</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                Сохрани его! Он нужен для активации титулов.
              </p>
              <div className="flex items-center gap-2">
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
            </div>

            <h2 className="text-2xl font-black mb-4">Твои титулы ({ownedTitles.length})</h2>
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
                      <p className="text-sm text-slate-600 dark:text-slate-400">{t.description}</p>
                      <div className="mt-3">
                        {t.is_active ? (
                          <span className="text-xs text-green-600 dark:text-green-400 font-bold">✓ Активен</span>
                        ) : (
                          <button className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline">
                            Активировать
                          </button>
                        )}
                      </div>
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
