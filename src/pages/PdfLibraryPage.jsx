import { Download } from "lucide-react";
import { FREE_PDFS } from "../data/books";
import { useStore } from "../context/StoreContext";
import { downloadPdfDocument } from "../utils/pdfGenerator";

export default function PdfLibraryPage() {
  const { lang } = useStore();

  const t = {
    uz: {
      title: "Bepul PDF kutubxona",
      sub: "Rus tilini o'rganishda eng ko'p kerak bo'ladigan jadvallar va qo'llanmalarni PDF formatida yuklab oling.",
      download: "PDF yuklab olish",
      preview: "Ichidagi ma'lumotlar:"
    },
    ru: {
      title: "Бесплатная PDF-библиотека",
      sub: "Скачивайте самые нужные таблицы и шпаргалки для изучения русского языка в формате PDF.",
      download: "Скачать PDF",
      preview: "Содержание:"
    }
  }[lang];

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>{t.title}</h2>
            <p>{t.sub}</p>
          </div>
        </div>

        <div className="grid-3">
          {FREE_PDFS.map((pdf) => {
            const title = lang === "uz" ? pdf.titleUz : pdf.titleRu;
            const desc = lang === "uz" ? pdf.descUz : pdf.descRu;
            return (
              <article key={pdf.id} className="pdf-card">
                <div className="pdf-meta">
                  <span style={{ fontWeight: 600, color: "var(--accent)" }}>{pdf.level}</span>
                  <span>
                    {pdf.pages} {lang === "uz" ? "sahifa" : "стр."} • {pdf.size}
                  </span>
                </div>
                <h3 className="book-title">{title}</h3>
                <p className="book-author" style={{ marginBottom: 0 }}>
                  {desc}
                </p>

                <div
                  style={{
                    background: "var(--bg-soft)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    padding: "0.75rem",
                    fontSize: "0.82rem",
                    color: "var(--muted)"
                  }}
                >
                  <strong style={{ display: "block", color: "var(--text)", marginBottom: "0.35rem" }}>
                    {t.preview}
                  </strong>
                  {pdf.lines.slice(0, 4).map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>

                <button
                  className="btn btn-primary btn-sm"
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
  );
}
