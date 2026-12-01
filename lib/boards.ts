export type BoardGroup = "Общие" | "Интересы" | "Жизнь" | "ЮГУ";

export interface Board {
  name: string;
  slug: string;
  desc: string;
  group: BoardGroup;
}

export const BOARDS: Board[] = [
  // Общие
  { name: "Общая беседа", slug: "general", desc: "Без определённой тематики", group: "Общие" },
  { name: "Признания", slug: "conf", desc: "Анонимные истории без осуждения", group: "Общие" },
  { name: "Бред", slug: "flood", desc: "Минимум цензуры, максимум хаоса", group: "Общие" },

  // Интересы
  { name: "Геймдев", slug: "gamedev", desc: "Разработка игр, питчи, фидбек", group: "Интересы" },
  { name: "Ретро", slug: "retro", desc: "Старые игры, эмуляция, пиксель-арт", group: "Интересы" },
  { name: "Визуальные новеллы", slug: "vn", desc: "VN, доджо, визуальные романы", group: "Интересы" },
  { name: "Технологии", slug: "tech", desc: "Код, софт, интернет", group: "Интересы" },
  { name: "Железо", slug: "hardware", desc: "Компы, сборки, девайсы", group: "Интересы" },
  { name: "Наука", slug: "science", desc: "Физика, космос, факты", group: "Интересы" },
  { name: "Книги", slug: "books", desc: "Что читаем и перечитываем", group: "Интересы" },
  { name: "Кино", slug: "cinema", desc: "Фильмы, сериалы, разборы", group: "Интересы" },
  { name: "Аниме", slug: "anime", desc: "Аниме", group: "Интересы" },
  { name: "Манга", slug: "manga", desc: "Манга и ранобэ", group: "Интересы" },
  { name: "Музыка", slug: "music", desc: "Треки, альбомы, жанры", group: "Интересы" },
  { name: "Арт", slug: "art", desc: "Рисование, скетчи, коллабы", group: "Интересы" },
  { name: "Мемы", slug: "memes", desc: "Свежие мемы и шаблоны", group: "Интересы" },

  // Жизнь
  { name: "Истории", slug: "life", desc: "Случаи из жизни", group: "Жизнь" },
  { name: "Спорт", slug: "lifesport", desc: "Футбол, зал, соревнования", group: "Жизнь" },
  { name: "Здоровье", slug: "fit", desc: "Форма, сон, питание", group: "Жизнь" },
  { name: "Еда", slug: "food", desc: "Рецепты, столовки, доставка", group: "Жизнь" },
  { name: "Путешествия", slug: "travel", desc: "Города, поездки, маршруты", group: "Жизнь" },
  { name: "Животные", slug: "pets", desc: "Котики, пёсики и прочие", group: "Жизнь" },
  { name: "Деньги", slug: "money", desc: "Подработки, стипендии, финансы", group: "Жизнь" },

  // ЮГУ — спорт остаётся "sport", старые посты не мигрируются
  { name: "Гуманитарные науки", slug: "humanities", desc: "ВШ гуманитарных наук", group: "ЮГУ" },
  { name: "Инженерная школа", slug: "engineering", desc: "ИШ цифровых технологий", group: "ЮГУ" },
  { name: "Физкультура и спорт", slug: "sport", desc: "ВШ физической культуры", group: "ЮГУ" },
  { name: "Экологическая школа", slug: "ecology", desc: "Высшая экологическая школа", group: "ЮГУ" },
  { name: "Цифровая экономика", slug: "economy", desc: "ВШ цифровой экономики", group: "ЮГУ" },
  { name: "Нефтяная школа", slug: "oil", desc: "Высшая нефтяная школа", group: "ЮГУ" },
  { name: "Школа права", slug: "law", desc: "Высшая школа права", group: "ЮГУ" },
  { name: "Политехническая школа", slug: "polytech", desc: "Политехническая школа", group: "ЮГУ" },
];

export const GROUPS: BoardGroup[] = ["Общие", "Интересы", "Жизнь", "ЮГУ"];

export const boardBySlug = (slug: string): Board =>
  BOARDS.find((b) => b.slug === slug) ||
  { name: slug, slug, desc: `Беседа в разделе /${slug}/`, group: "Общие" };
