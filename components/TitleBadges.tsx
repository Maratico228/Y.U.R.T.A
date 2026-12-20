"use client";

const IC = {
  star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
};

function I({ d, className = "w-4 h-4" }: { d: React.ReactNode; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {d}
    </svg>
  );
}

const styles: Record<string, string> = {
  common: "bg-gray-100 dark:bg-gray-900/60 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-700",
  rare: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-700",
  epic: "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-300 dark:border-purple-700",
  legendary: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-300 dark:border-yellow-700",
};

export default function TitleBadges({ titles }: { titles: Array<{ id: number; name: string; rarity: string; description: string }> }) {
  if (!titles || titles.length === 0) return null;
  return (
    <span className="inline-flex flex-wrap gap-1 ml-1 align-middle">
      {titles.slice(0, 3).map((t) => (
        <span
          key={t.id}
          title={t.description}
          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wide ${styles[t.rarity] || styles.common}`}
        >
          <I d={IC.star} className="w-2.5 h-2.5" />
          {t.name}
        </span>
      ))}
    </span>
  );
}
