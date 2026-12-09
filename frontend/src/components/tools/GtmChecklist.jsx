import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";

const CHECK_IDS = [
  "container",
  "ga4",
  "conversions",
  "enhanced",
  "server",
  "consent",
  "adsTags",
  "qa",
];

function scoreBand(score, total) {
  const pct = score / total;
  if (pct >= 0.75) return "strong";
  if (pct >= 0.45) return "mixed";
  return "weak";
}

export default function GtmChecklist() {
  const { t } = useLanguage();
  const [checks, setChecks] = useState(() =>
    Object.fromEntries(CHECK_IDS.map((id) => [id, false]))
  );

  const score = useMemo(
    () => CHECK_IDS.reduce((sum, id) => sum + (checks[id] ? 1 : 0), 0),
    [checks]
  );
  const total = CHECK_IDS.length;
  const band = scoreBand(score, total);
  const pct = Math.round((score / total) * 100);

  const toggle = (id) => {
    setChecks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const auditLink = `/contact?intent=ads&score=${score}/${total}`;

  return (
    <div className="tools-panel">
      <div className="tools-panel__intro">
        <h2 className="tools-panel__title">{t("tools.gtm.title")}</h2>
        <p className="tools-panel__text">{t("tools.gtm.text")}</p>
      </div>

      <div className="tools-check">
        <ul className="tools-check__list" role="list">
          {CHECK_IDS.map((id, index) => (
            <li key={id}>
              <label className={`tools-check__item${checks[id] ? " is-on" : ""}`}>
                <input
                  type="checkbox"
                  checked={checks[id]}
                  onChange={() => toggle(id)}
                />
                <span className="tools-check__index">{String(index + 1).padStart(2, "0")}</span>
                <span className="tools-check__body">
                  <span className="tools-check__label">{t(`tools.gtm.items.${id}.label`)}</span>
                  <span className="tools-check__desc">{t(`tools.gtm.items.${id}.desc`)}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>

        <div className={`tools-score tools-score--${band}`} aria-live="polite">
          <div className="tools-score__ring" style={{ "--score": `${pct}%` }}>
            <strong>
              {score}/{total}
            </strong>
          </div>
          <div className="tools-score__copy">
            <h3>{t(`tools.gtm.bands.${band}.title`)}</h3>
            <p>{t(`tools.gtm.bands.${band}.text`)}</p>
          </div>
        </div>
      </div>

      <div className="tools-panel__cta">
        <p>{t("tools.gtm.ctaText")}</p>
        <Link to={auditLink} className="tools-panel__btn">
          {t("cta.ads")}
        </Link>
      </div>
    </div>
  );
}
