import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, ShoppingCart } from "lucide-react";
import { BOOKS } from "../data/books";
import { useStore } from "../context/StoreContext";
import { downloadPdfDocument } from "../utils/pdfGenerator";

export default function BookDetailPage() {
  const { id } = useParams();
  const { lang, addToCart } = useStore();
  const book = BOOKS.find((b) => b.id === id);

  if (!book) {
    return (
      <section className="section">
        <div className="container">
          <p>{lang === "uz" ? "Darslik topilmadi." : "Учебник не найден."}</p>
          <Link to="/katalog" className="btn btn-outline btn-sm">
            ← {lang === "uz" ? "Katalogga qaytish" : "Назад в каталог"}
          </Link>
        </div>
      </section>
    );
  }

  const title = lang === "uz" ? book.titleUz : book.titleRu;
  const desc = lang === "uz" ? book.descUz : book.descRu;
  const currency = lang === "uz" ? "so'm" : "сум";

  const handleSamplePdf = () => {
    const lines = [
      `Muallif / Автор: ${book.author}`,
      `Daraja / Уровень: ${book.level} | ${book.category}`,
      "",
      "Namunaviy tarjimalar / Примеры с переводом:",
      "",
      ...book.translations.map((tr, i) => `${i + 1}. ${tr.ru}  —  ${tr.uz}`)
    ];
    downloadPdfDocument({
      filename: `${book.id}-namuna.pdf`,
      title,
      subtitle: `${book.author} • ${book.level}`,
      lines
    });
  };

  return (
    <section className="section">
      <div className="container">
        <Link to="/katalog" className="btn btn-outline btn-sm" style={{ marginBottom: "1.5rem" }}>
          <ArrowLeft size={15} />
          <span>{lang === "uz" ? "Katalogga qaytish" : "Назад в каталог"}</span>
        </Link>

        <div className="detail-grid">
          <div className="detail-cover" style={{ background: book.coverColor }}>
            <div className="book-thumb-top">
              <span className="level-pill">{book.level}</span>
              <span>{book.category}</span>
            </div>
            <h2>{title}</h2>
            <span style={{ opacity: 0.85, fontSize: "0.9rem" }}>{book.author}</span>
          </div>

          <div>
            <h1 style={{ margin: "0 0 0.75rem", fontSize: "1.9rem", lineHeight: 1.2 }}>{title}</h1>
            <p style={{ color: "var(--muted)", margin: "0 0 1.25rem" }}>{desc}</p>

            <div className="book-price-row">
              <span className="price" style={{ fontSize: "1.5rem" }}>
                {book.price.toLocaleString("ru-RU")} {currency}
              </span>
              {book.oldPrice && (
                <span className="old-price">
                  {book.oldPrice.toLocaleString("ru-RU")} {currency}
                </span>
              )}
            </div>

            <div className="meta-list">
              <div>
                <span>{lang === "uz" ? "Muallif" : "Автор"}</span>
                <strong>{book.author}</strong>
              </div>
              <div>
                <span>{lang === "uz" ? "Daraja" : "Уровень"}</span>
                <strong>{book.level}</strong>
              </div>
              <div>
                <span>{lang === "uz" ? "Sahifalar" : "Страниц"}</span>
                <strong>{book.pages}</strong>
              </div>
              <div>
                <span>{lang === "uz" ? "Format" : "Формат"}</span>
                <strong>{book.format}</strong>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <button className="btn btn-primary" type="button" onClick={() => addToCart(book)}>
                <ShoppingCart size={16} />
                <span>{lang === "uz" ? "Savatga qo'shish" : "Добавить в корзину"}</span>
              </button>

              <button className="btn btn-outline" type="button" onClick={handleSamplePdf}>
                <Download size={16} />
                <span>{lang === "uz" ? "Namuna PDF yuklab olish" : "Скачать пример PDF"}</span>
              </button>
            </div>

            <div className="translation-box">
              <div className="translation-head">
                {lang === "uz"
                  ? "Kitobdan namunaviy gaplar (Ruscha ↔ O'zbekcha tarjimasi)"
                  : "Примеры из учебника (Русский ↔ Узбекский перевод)"}
              </div>
              {book.translations.map((item, idx) => (
                <div key={idx} className="translation-row">
                  <strong>{item.ru}</strong>
                  <span style={{ color: "var(--muted)" }}>{item.uz}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
