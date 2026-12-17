import { Link } from "react-router-dom";
import { Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useStore } from "../context/StoreContext";

export default function BookCard({ book }) {
  const { lang, addToCart } = useStore();
  const [added, setAdded] = useState(false);

  const title = lang === "uz" ? book.titleUz : book.titleRu;
  const currency = lang === "uz" ? "so'm" : "сум";
  const addLabel = lang === "uz" ? "Savatga" : "В корзину";
  const addedLabel = lang === "uz" ? "Qo'shildi" : "Добавлено";
  const detailsLabel = lang === "uz" ? "Batafsil" : "Подробнее";

  const handleAdd = () => {
    addToCart(book);
    setAdded(true);
    setTimeout(() => setAdded(false), 1100);
  };

  return (
    <article className="book-card">
      <Link to={`/kitob/${book.id}`} className="book-thumb" style={{ background: book.coverColor }}>
        <div className="book-thumb-top">
          <span className="level-pill">{book.level}</span>
          <span>{book.category}</span>
        </div>
        <div className="book-thumb-title">{title}</div>
      </Link>

      <div className="book-info">
        <Link to={`/kitob/${book.id}`}>
          <h3 className="book-title">{title}</h3>
        </Link>
        <p className="book-author">
          {book.author} • {book.pages} {lang === "uz" ? "bet" : "стр."}
        </p>

        <div className="book-price-row">
          <span className="price">
            {book.price.toLocaleString("ru-RU")} {currency}
          </span>
          {book.oldPrice && (
            <span className="old-price">
              {book.oldPrice.toLocaleString("ru-RU")} {currency}
            </span>
          )}
        </div>

        <div className="book-actions">
          <button
            className={`btn btn-sm ${added ? "btn-primary" : "btn-dark"}`}
            type="button"
            onClick={handleAdd}
          >
            {added ? <Check size={15} /> : <ShoppingCart size={15} />}
            <span>{added ? addedLabel : addLabel}</span>
          </button>
          <Link to={`/kitob/${book.id}`} className="btn btn-outline btn-sm">
            {detailsLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}
