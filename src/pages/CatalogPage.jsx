import { useMemo, useState } from "react";
import { BOOKS } from "../data/books";
import { useStore } from "../context/StoreContext";
import BookCard from "../components/BookCard";

export default function CatalogPage() {
  const { lang } = useStore();
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");

  const t = {
    uz: {
      title: "Darsliklar do'koni",
      sub: "O'zingizga mos rus tili darsligini tanlang va buyurtma bering.",
      searchPh: "Kitob nomi yoki muallif...",
      allLevels: "Barcha darajalar",
      allCats: "Barcha toifalar",
      sortDefault: "Saralash: Tavsiya etilgan",
      sortLow: "Narx: Arzondan qimmatga",
      sortHigh: "Narx: Qimmatdan arzonga",
      empty: "So'rovingiz bo'yicha darslik topilmadi."
    },
    ru: {
      title: "Магазин учебников",
      sub: "Выберите подходящий учебник русского языка и оформите заказ.",
      searchPh: "Название книги или автор...",
      allLevels: "Все уровни",
      allCats: "Все категории",
      sortDefault: "Сортировка: Рекомендуемые",
      sortLow: "Цена: Сначала дешевле",
      sortHigh: "Цена: Сначала дороже",
      empty: "По вашему запросу учебники не найдены."
    }
  }[lang];

  const categories = [...new Set(BOOKS.map((b) => b.category))];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = BOOKS.filter((b) => {
      if (level !== "all" && b.level !== level) return false;
      if (category !== "all" && b.category !== category) return false;
      if (q) {
        const hay = `${b.titleUz} ${b.titleRu} ${b.author} ${b.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);
    return list;
  }, [search, level, category, sort]);

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>{t.title}</h2>
            <p>{t.sub}</p>
          </div>
        </div>

        <div className="filters-bar">
          <input
            className="input input-search"
            type="search"
            placeholder={t.searchPh}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select className="select" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="all">{t.allLevels}</option>
            <option value="A1">A1</option>
            <option value="A2">A2</option>
            <option value="B1">B1</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
          </select>

          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">{t.allCats}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="default">{t.sortDefault}</option>
            <option value="low">{t.sortLow}</option>
            <option value="high">{t.sortHigh}</option>
          </select>
        </div>

        {filtered.length ? (
          <div className="grid-4">
            {filtered.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <p style={{ color: "var(--muted)" }}>{t.empty}</p>
        )}
      </div>
    </section>
  );
}
