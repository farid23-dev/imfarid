import { useEffect, useState } from "react";
import Footer from "../components/Footer";
import { useLanguage } from "../i18n/LanguageContext";
import { downloadCvAsPdf } from "../utils/cvPdf";
import "../styles/cv-page.css";

const CVS = [
  {
    id: "it",
    href: "/cv/it-eng.html",
    titleKey: "cvPage.itTitle",
    descKey: "cvPage.itDesc",
    pdfName: "Farid-Ismayilov-IT-CV",
  },
  {
    id: "android",
    href: "/cv/android-eng.html",
    titleKey: "cvPage.androidTitle",
    descKey: "cvPage.androidDesc",
    pdfName: "Farid-Ismayilov-Android-CV",
  },
];

export default function CvPage() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [activeId, setActiveId] = useState("it");
  const [busyId, setBusyId] = useState("");
  const [hint, setHint] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = window.setTimeout(() => setVisible(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  const active = CVS.find((cv) => cv.id === activeId) || CVS[0];

  const handleDownload = async (cv) => {
    setBusyId(cv.id);
    setHint(t("cvPage.printHint"));
    try {
      await downloadCvAsPdf(cv.href, cv.pdfName);
    } catch {
      setHint(t("cvPage.downloadError"));
    } finally {
      setBusyId("");
    }
  };

  return (
    <main className={`cv-page ${visible ? "is-visible" : ""}`}>
      <section className="cv-page__hero">
        <div className="cv-page__hero-inner">
          <span className="cv-page__label">{t("cvPage.label")}</span>
          <h1 className="cv-page__title">{t("cvPage.title")}</h1>
          <p className="cv-page__subtitle">{t("cvPage.subtitle")}</p>
        </div>
      </section>

      <section className="cv-page__content">
        <div className="cv-page__content-inner">
          <div className="cv-page__cards" role="tablist" aria-label={t("cvPage.title")}>
            {CVS.map((cv) => {
              const selected = cv.id === activeId;
              return (
                <button
                  key={cv.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`cv-page__card${selected ? " is-active" : ""}`}
                  onClick={() => setActiveId(cv.id)}
                >
                  <span className="cv-page__card-title">{t(cv.titleKey)}</span>
                  <span className="cv-page__card-desc">{t(cv.descKey)}</span>
                </button>
              );
            })}
          </div>

          <div className="cv-page__viewer">
            <div className="cv-page__viewer-bar">
              <h2>{t(active.titleKey)}</h2>
              <div className="cv-page__viewer-actions">
                <a
                  href={active.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cv-page__btn cv-page__btn--ghost"
                >
                  {t("cvPage.openFull")}
                </a>
                <button
                  type="button"
                  className="cv-page__btn cv-page__btn--primary"
                  disabled={busyId === active.id}
                  onClick={() => handleDownload(active)}
                >
                  {busyId === active.id ? t("cvPage.preparing") : t("cvPage.downloadPdf")}
                </button>
              </div>
            </div>

            {hint && <p className="cv-page__hint">{hint}</p>}

            <div className="cv-page__frame-wrap">
              <iframe
                key={active.href}
                title={t(active.titleKey)}
                src={active.href}
                className="cv-page__frame"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
