import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import "../styles/intent-ctas.css";

/**
 * Split CTAs by buyer intent: ads/tracking vs web/Android builds.
 */
export default function IntentCtas({
  className = "intent-ctas",
  primaryClassName = "",
  secondaryClassName = "",
  layout = "row",
}) {
  const { t } = useLanguage();

  return (
    <div className={`${className}${layout === "stack" ? ` ${className}--stack` : ""}`}>
      <Link
        to="/contact?intent=ads"
        className={primaryClassName || `${className}__btn ${className}__btn--ads`}
      >
        {t("cta.ads")}
      </Link>
      <Link
        to="/contact?intent=build"
        className={secondaryClassName || `${className}__btn ${className}__btn--build`}
      >
        {t("cta.build")}
      </Link>
    </div>
  );
}
