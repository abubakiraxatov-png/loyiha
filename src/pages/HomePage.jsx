import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, Download, FileText, Send, Sparkles, Truck } from "lucide-react";
import { BOOKS, FREE_PDFS } from "../data/books";
import { useStore } from "../context/StoreContext";
import BookCard from "../components/BookCard";
import { downloadPdfDocument } from "../utils/pdfGenerator";

export default function HomePage() {
  const { lang } = useStore();
  const featured = BOOKS.filter((b) => b.featured);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [level, setLevel] = useState("A1");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  const t = {
    uz: {
      tag: "O'zbekcha ↔ Ruscha tarjimasi bilan",
      h1: "Rus tili darsliklari do'koni va PDF kutubxonasi",
      sub: "A1 dan C1 darajagacha eng sara bosma darsliklarga buyurtma bering yoki bepul PDF qo'llanmalarni bir zumda yuklab oling.",
      ctaShop: "Darsliklarni ko'rish",
      ctaPdf: "Bepul PDFlar",
      featuredTitle: "Ommabop darsliklar",
      featuredSub: "Tarjima va mashqlar bilan boyitilgan eng ko'p sotilayotgan kitoblar",
      allBooks: "Barcha darsliklar",
      pdfTitle: "Bepul PDF qo'llanmalar",
      pdfSub: "Ro'yxatdan o'tmasdan hoziroq yuklab oling",
      download: "PDF yuklab olish",
      servicesTitle: "Xizmatlar",
      servicesSub: "Rus tilini samarali o'rganish uchun barcha qulayliklar",
      servicesList: [
        {
          icon: BookOpen,
          title: "Bosma darsliklar do'koni",
          desc: "A1 dan C1 darajagacha o'zbekcha izohli va mashqli sifatli kitoblar."
        },
        {
          icon: FileText,
          title: "Bepul PDF kutubxona",
          desc: "Ro'yxatdan o'tmasdan grammatika va so'zlashuv qo'llanmalarini yuklab oling."
        },
        {
          icon: Sparkles,
          title: "Daraja bo'yicha maslahat",
          desc: "Maqsadingiz va bilimingizga mos darslik tanlashda bepul ko'mak."
        }
      ],
      whyTitle: "Nega biz",
      whySub: "O'quvchilar va o'qituvchilar nima uchun KitobRus'ni tanlaydi",
      whyList: [
        {
          icon: CheckCircle2,
          title: "Ikki tilli tushuntirish",
          desc: "Har bir mavzu o'zbekcha va ruscha parallel tarjima bilan berilgan."
        },
        {
          icon: Truck,
          title: "Tezkor yetkazib berish",
          desc: "Toshkent va barcha viloyatlarga qisqa muddatda yetkazib beramiz."
        },
        {
          icon: Download,
          title: "Qo'shimcha materiallar",
          desc: "Asosiy darsliklarga mos bepul PDF mashqlar va lug'atlar to'plami."
        }
      ],
      applyTitle: "Ariza qoldirish",
      applySub: "Savolingiz bormi yoki kitob tanlashda yordam kerakmi? Ma'lumotlaringizni qoldiring.",
      formName: "Ismingiz",
      formPhone: "Telefon raqamingiz",
      formLevel: "Hozirgi darajangiz",
      formMsg: "Izoh (ixtiyoriy)",
      formSubmit: "Ariza yuborish",
      formSubmitting: "Yuborilmoqda...",
      formSuccess: "Arizangiz qabul qilindi! Tez orada bog'lanamiz.",
      formFallback: "Arizangiz saqlandi. Telegram bot ulanmagan bo'lsa ham ma'lumot qabul qilindi."
    },
    ru: {
      tag: "С переводом Узбекский ↔ Русский",
      h1: "Магазин учебников русского языка и PDF-библиотека",
      sub: "Заказывайте лучшие печатные учебники от уровня A1 до C1 или скачивайте бесплатные PDF-пособия за один клик.",
      ctaShop: "Смотреть каталог",
      ctaPdf: "Бесплатные PDF",
      featuredTitle: "Популярные учебники",
      featuredSub: "Бестселлеры с параллельным переводом и практическими заданиями",
      allBooks: "Все учебники",
      pdfTitle: "Бесплатные PDF-пособия",
      pdfSub: "Скачивайте сразу без регистрации",
      download: "Скачать PDF",
      servicesTitle: "Услуги",
      servicesSub: "Всё необходимое для эффективного изучения русского языка",
      servicesList: [
        {
          icon: BookOpen,
          title: "Магазин печатных учебников",
          desc: "Качественные книги от уровня A1 до C1 с пояснениями и упражнениями."
        },
        {
          icon: FileText,
          title: "Бесплатная PDF-библиотека",
          desc: "Скачивайте пособия по грамматике и разговорной речи без регистрации."
        },
        {
          icon: Sparkles,
          title: "Подбор по уровню",
          desc: "Поможем выбрать подходящий учебник под ваши цели и текущий уровень."
        }
      ],
      whyTitle: "Почему мы",
      whySub: "Почему ученики и преподаватели выбирают KitobRus",
      whyList: [
        {
          icon: CheckCircle2,
          title: "Двуязычные объяснения",
          desc: "Каждая тема сопровождается параллельным переводом на узбекский и русский."
        },
        {
          icon: Truck,
          title: "Быстрая доставка",
          desc: "Оперативная доставка по Ташкенту и всем регионам Узбекистана."
        },
        {
          icon: Download,
          title: "Дополнительные материалы",
          desc: "Бесплатные PDF-упражнения и словарики в дополнение к основным книгам."
        }
      ],
      applyTitle: "Оставить заявку",
      applySub: "Есть вопрос или нужна помощь с выбором учебника? Оставьте ваши контакты.",
      formName: "Ваше имя",
      formPhone: "Номер телефона",
      formLevel: "Текущий уровень",
      formMsg: "Комментарий (необязательно)",
      formSubmit: "Отправить заявку",
      formSubmitting: "Отправка...",
      formSuccess: "Заявка принята! Мы скоро свяжемся с вами.",
      formFallback: "Заявка сохранена. Данные приняты даже без настроенного Telegram-бота."
    }
  }[lang];

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);
    try {
      const response = await fetch("/api/ariza", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ism: name.trim(),
          telefon: phone.trim(),
          xizmat: level,
          izoh: message.trim()
        })
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setSubmitResult({ ok: false, error: data.error });
      } else {
        setSubmitResult({ ok: true, id: data.id, sent: Boolean(data.telegram?.sent) });
        setName("");
        setPhone("");
        setMessage("");
      }
    } catch {
      setSubmitResult({ ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="hero-inner">
            <span className="tag">{t.tag}</span>
            <h1>{t.h1}</h1>
            <p>{t.sub}</p>
            <div className="hero-actions">
              <Link to="/katalog" className="btn btn-primary">
                <span>{t.ctaShop}</span>
                <ArrowRight size={16} />
              </Link>
              <Link to="/pdf-kutubxona" className="btn btn-outline">
                <Download size={16} />
                <span>{t.ctaPdf}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{t.featuredTitle}</h2>
              <p>{t.featuredSub}</p>
            </div>
            <Link to="/katalog" className="btn btn-outline btn-sm">
              {t.allBooks} →
            </Link>
          </div>

          <div className="grid-4">
            {featured.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{t.pdfTitle}</h2>
              <p>{t.pdfSub}</p>
            </div>
            <Link to="/pdf-kutubxona" className="btn btn-outline btn-sm">
              {t.ctaPdf} →
            </Link>
          </div>

          <div className="grid-3">
            {FREE_PDFS.map((pdf) => {
              const title = lang === "uz" ? pdf.titleUz : pdf.titleRu;
              const desc = lang === "uz" ? pdf.descUz : pdf.descRu;
              return (
                <article key={pdf.id} className="pdf-card">
                  <div className="pdf-meta">
                    <span>{pdf.level}</span>
                    <span>
                      {pdf.pages} {lang === "uz" ? "sahifa" : "стр."} • {pdf.size}
                    </span>
                  </div>
                  <h3 className="book-title">{title}</h3>
                  <p className="book-author" style={{ marginBottom: "0.5rem" }}>
                    {desc}
                  </p>
                  <button
                    className="btn btn-outline btn-sm"
                    type="button"
                    style={{ marginTop: "auto" }}
                    onClick={() =>
                      downloadPdfDocument({
                        filename: `${pdf.id}.pdf`,
                        title,
                        subtitle: `${pdf.level} • KitobRus`,
                        lines: pdf.lines
                      })
                    }
                  >
                    <Download size={15} />
                    <span>{t.download}</span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="xizmatlar" className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{t.servicesTitle}</h2>
              <p>{t.servicesSub}</p>
            </div>
          </div>
          <div className="grid-3">
            {t.servicesList.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="pdf-card">
                  <div className="logo-mark" style={{ marginBottom: "0.75rem" }}>
                    <Icon size={17} />
                  </div>
                  <h3 className="book-title">{item.title}</h3>
                  <p className="book-author" style={{ marginBottom: 0 }}>
                    {item.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="nega-biz" className="section section-soft">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{t.whyTitle}</h2>
              <p>{t.whySub}</p>
            </div>
          </div>
          <div className="grid-3">
            {t.whyList.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="pdf-card">
                  <div className="logo-mark" style={{ marginBottom: "0.75rem", background: "var(--accent)" }}>
                    <Icon size={17} />
                  </div>
                  <h3 className="book-title">{item.title}</h3>
                  <p className="book-author" style={{ marginBottom: 0 }}>
                    {item.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="ariza" className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{t.applyTitle}</h2>
              <p>{t.applySub}</p>
            </div>
          </div>
          <form className="checkout-card" onSubmit={handleInquirySubmit} style={{ maxWidth: "640px" }}>
            <div className="form-group">
              <label htmlFor="ariza-name">{t.formName}</label>
              <input
                id="ariza-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Azizbek Karimov"
              />
            </div>
            <div className="form-group">
              <label htmlFor="ariza-phone">{t.formPhone}</label>
              <input
                id="ariza-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
              />
            </div>
            <div className="form-group">
              <label htmlFor="ariza-level">{t.formLevel}</label>
              <select id="ariza-level" value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="A1">A1 — Boshlang'ich</option>
                <option value="A2">A2 — Asosiy</option>
                <option value="B1">B1 — O'rta</option>
                <option value="B2">B2 — Yuqori o'rta</option>
                <option value="C1">C1 — Erkin muloqot</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="ariza-message">{t.formMsg}</label>
              <textarea
                id="ariza-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={lang === "uz" ? "Qaysi darslik qiziqtirmoqda?" : "Какой учебник вас интересует?"}
              />
            </div>
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              <Send size={15} />
              <span>{submitting ? t.formSubmitting : t.formSubmit}</span>
            </button>
            {submitResult && (
              <p style={{ marginTop: "0.9rem", marginBottom: 0, color: submitResult.ok ? "var(--accent)" : "#dc2626", fontWeight: 500 }}>
                {submitResult.ok
                  ? `#${submitResult.id} — ${submitResult.sent ? t.formSuccess : t.formFallback}`
                  : submitResult.error || t.formFallback}
              </p>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
