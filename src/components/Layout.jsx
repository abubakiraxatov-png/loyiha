import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { BookOpen, Globe, Menu, ShoppingBag, X } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function Layout({ children }) {
  const { lang, toggleLang, cartCount } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, [pathname, hash]);

  const t = {
    uz: {
      services: "Xizmatlar",
      whyUs: "Nega biz",
      apply: "Ariza qoldirish",
      applyShort: "Ariza",
      catalog: "Darsliklar do'koni",
      pdfs: "Bepul PDFlar",
      cart: "Savat",
      footerNote: "Rus tili darsliklari do'koni va bepul PDF kutubxonasi."
    },
    ru: {
      services: "Услуги",
      whyUs: "Почему мы",
      apply: "Оставить заявку",
      applyShort: "Заявка",
      catalog: "Магазин учебников",
      pdfs: "Бесплатные PDF",
      cart: "Корзина",
      footerNote: "Магазин учебников русского языка и бесплатная PDF-библиотека."
    }
  }[lang];

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="logo" onClick={closeMenu}>
            <span className="logo-mark">
              <BookOpen size={17} />
            </span>
            <span>KitobRus</span>
          </Link>

          <div className="header-right">
            <nav className={`nav ${menuOpen ? "open" : ""}`} aria-label="Asosiy menyu">
              <Link to="/#xizmatlar" onClick={closeMenu}>
                {t.services}
              </Link>
              <Link to="/#nega-biz" onClick={closeMenu}>
                {t.whyUs}
              </Link>
              <Link to="/#ariza" onClick={closeMenu}>
                {t.apply}
              </Link>
              <NavLink to="/katalog" onClick={closeMenu}>
                {t.catalog}
              </NavLink>
              <NavLink to="/pdf-kutubxona" onClick={closeMenu}>
                {t.pdfs}
              </NavLink>
            </nav>

            <div className="header-actions">
              <button className="lang-btn" type="button" onClick={toggleLang}>
                <Globe size={15} />
                <span>{lang === "uz" ? "UZ / RU" : "RU / UZ"}</span>
              </button>

              <Link to="/savat" className="cart-link" onClick={closeMenu}>
                <ShoppingBag size={16} />
                <span>{t.cart}</span>
                <span className="cart-badge">{cartCount}</span>
              </Link>

              <button
                className="mobile-menu-btn"
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-label="Menyu"
                aria-expanded={menuOpen}
              >
                {menuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© 2026 KitobRus — {t.footerNote}</span>
          <nav className="footer-nav" aria-label="Pastki menyu">
            <Link to="/#xizmatlar">{t.services}</Link>
            <Link to="/#ariza">{t.applyShort}</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
