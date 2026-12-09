import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import "../styles/results.css";

const PROOF_KEYS = ["tracking", "performance", "fullstackAds"];

export default function Results() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className={`results ${visible ? "is-visible" : ""}`} id="results">
      <div className="results__inner">
        <div className="results__header">
          <span className="results__label">{t("results.label")}</span>
          <h2 className="results__title">{t("results.title")}</h2>
          <p className="results__subtitle">{t("results.subtitle")}</p>
        </div>

        <div className="results__grid">
          {PROOF_KEYS.map((key, index) => (
            <article
              key={key}
              className="results__item"
              style={{ animationDelay: `${0.1 + index * 0.08}s` }}
            >
              <span className="results__metric">{t(`results.items.${key}.metric`)}</span>
              <h3 className="results__item-title">{t(`results.items.${key}.title`)}</h3>
              <p className="results__item-text">{t(`results.items.${key}.text`)}</p>
            </article>
          ))}
        </div>

        <div className="results__cta">
          <Link to="/contact" className="results__cta-btn">
            {t("results.cta")}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
