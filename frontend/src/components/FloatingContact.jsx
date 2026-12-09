import { useEffect, useState } from "react";
import WhatsAppIcon from "./WhatsAppIcon";
import { SOCIAL_LINKS } from "../constants/social";
import { useLanguage } from "../i18n/LanguageContext";
import "../styles/floating-contact.css";

export default function FloatingContact() {
  const { t } = useLanguage();
  const [ready, setReady] = useState(true);

  useEffect(() => {
    // Re-trigger entrance animation after first paint.
    setReady(false);
    const timer = window.setTimeout(() => setReady(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className={`floating-contact${ready ? " is-ready" : ""}`} aria-label={t("floating.groupLabel")}>
      <a
        href={SOCIAL_LINKS.whatsapp}
        className="floating-contact__btn floating-contact__btn--whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("floating.whatsapp")}
      >
        <span className="floating-contact__pulse" aria-hidden="true" />
        <span className="floating-contact__pulse floating-contact__pulse--delay" aria-hidden="true" />
        <span className="floating-contact__icon">
          <WhatsAppIcon size={22} />
        </span>
        <span className="floating-contact__tooltip">{t("floating.whatsapp")}</span>
      </a>

      <a
        href={SOCIAL_LINKS.phone}
        className="floating-contact__btn floating-contact__btn--call"
        aria-label={t("floating.call")}
      >
        <span className="floating-contact__pulse floating-contact__pulse--call" aria-hidden="true" />
        <span className="floating-contact__icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </span>
        <span className="floating-contact__tooltip">{t("floating.call")}</span>
      </a>
    </div>
  );
}
