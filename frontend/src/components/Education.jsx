import { useEffect, useRef, useState } from "react";
import { fetchEducation } from "../api";
import { useLanguage } from "../i18n/LanguageContext";
import "../styles/education.css";

export default function Education({ variant = "home" }) {
  const { t, localize } = useLanguage();
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await fetchEducation();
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
      ? `education education--about ${visible ? "is-visible" : ""}`
      : `education ${visible ? "is-visible" : ""}`;

  return (
    <section ref={sectionRef} className={rootClass} id="education">
      <div className="education__inner">
        <div className="education__header">
          <span className="education__label">{t("education.label")}</span>
          <h2 className="education__title">{t("education.title")}</h2>
          <p className="education__subtitle">{t("education.subtitle")}</p>
        </div>

        {loading ? (
          <div className="education__loading">{t("education.loading")}</div>
        ) : items.length === 0 ? (
          <div className="education__empty">{t("education.empty")}</div>
        ) : (
          <div className="education__list">
            {items.map((item, index) => {
              const bullets = localize(item, "description");
              const field = localize(item, "field");
              return (
                <article
                  key={item.id}
                  className="education__item"
                  style={{ animationDelay: `${0.1 + index * 0.08}s` }}
                >
                  <div className="education__dot" aria-hidden="true" />
                  <div className="education__content">
                    <div className="education__top">
                      <div>
                        <h3 className="education__degree">
                          {localize(item, "degree") || item.degree}
                        </h3>
                        <p className="education__school">
                          {localize(item, "school") || item.school}
                        </p>
                        {field ? <p className="education__field">{field}</p> : null}
                      </div>
                      <div className="education__meta">
                        <span className="education__date">
                          {localize(item, "start_date") || item.start_date}
                          {" — "}
                          {localize(item, "end_date") || item.end_date}
                        </span>
                        {(localize(item, "location") || item.location) && (
                          <span className="education__location">
                            {localize(item, "location") || item.location}
                          </span>
                        )}
                      </div>
                    </div>
                    {Array.isArray(bullets) && bullets.length > 0 && (
                      <ul className="education__bullets">
                        {bullets.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
