import { useEffect, useRef, useState } from "react";
import { fetchCertifications } from "../api";
import { useLanguage } from "../i18n/LanguageContext";
import "../styles/certifications.css";

export default function Certifications({ variant = "home" }) {
  const { t, localize } = useLanguage();
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await fetchCertifications();
      setItems(Array.isArray(data) ? data : []);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const rootClass =
    variant === "about"
      ? `certs certs--about ${visible ? "is-visible" : ""}`
      : `certs ${visible ? "is-visible" : ""}`;

  return (
    <section ref={sectionRef} className={rootClass} id="certifications">
      <div className="certs__inner">
        <div className="certs__header">
          <span className="certs__label">{t("certifications.label")}</span>
          <h2 className="certs__title">{t("certifications.title")}</h2>
          <p className="certs__subtitle">{t("certifications.subtitle")}</p>
        </div>

        {loading ? (
          <div className="certs__loading">{t("certifications.loading")}</div>
        ) : items.length === 0 ? (
          <div className="certs__empty">{t("certifications.empty")}</div>
        ) : (
          <ul className="certs__grid">
            {items.map((item, index) => {
              const year = localize(item, "year") || item.year;
              return (
                <li
                  key={item.id}
                  className="certs__card"
                  style={{ animationDelay: `${0.08 + index * 0.06}s` }}
                >
                  <h3 className="certs__name">{localize(item, "title") || item.title}</h3>
                  <p className="certs__org">{localize(item, "organization") || item.organization}</p>
                  {year ? <span className="certs__year">{year}</span> : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
