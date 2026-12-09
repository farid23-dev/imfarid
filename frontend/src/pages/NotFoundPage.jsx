import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import { useLanguage } from "../i18n/LanguageContext";
import "../styles/error-page.css";

export default function NotFoundPage() {
  const { t } = useLanguage();

  return (
    <main className="error-page">
      <section className="error-page__hero">
        <div className="error-page__inner">
          <p className="error-page__code" aria-hidden="true">
            404
          </p>
          <h1 className="error-page__title">{t("errors.notFoundTitle")}</h1>
          <p className="error-page__text">{t("errors.notFoundText")}</p>
          <div className="error-page__actions">
            <Link to="/" className="error-page__btn error-page__btn--primary">
              {t("errors.backHome")}
            </Link>
            <Link to="/projects" className="error-page__btn">
              {t("errors.viewProjects")}
            </Link>
            <Link to="/contact" className="error-page__btn">
              {t("errors.contact")}
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
