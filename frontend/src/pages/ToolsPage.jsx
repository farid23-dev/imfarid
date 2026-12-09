import { useEffect, useState } from "react";
import Footer from "../components/Footer";
import GtmChecklist from "../components/tools/GtmChecklist";
import RoasCalculator from "../components/tools/RoasCalculator";
import { useLanguage } from "../i18n/LanguageContext";
import "../styles/tools-page.css";

const TABS = [
  { id: "roas", labelKey: "tools.tabs.roas" },
  { id: "gtm", labelKey: "tools.tabs.gtm" },
];

export default function ToolsPage() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [tab, setTab] = useState("roas");

  useEffect(() => {
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => setVisible(true), 80);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash === "gtm" || hash === "roas") setTab(hash);
  }, []);

  const selectTab = (id) => {
    setTab(id);
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <main className={`tools-page ${visible ? "is-visible" : ""}`}>
      <section className="tools-page__hero">
        <div className="tools-page__hero-inner">
          <span className="tools-page__label">{t("toolsPage.label")}</span>
          <h1 className="tools-page__title">{t("toolsPage.title")}</h1>
          <p className="tools-page__subtitle">{t("toolsPage.subtitle")}</p>
        </div>
      </section>

      <section className="tools-page__content">
        <div className="tools-page__content-inner">
          <div className="tools-page__tabs" role="tablist" aria-label={t("toolsPage.tabsLabel")}>
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls={`panel-${item.id}`}
                className={`tools-page__tab${tab === item.id ? " is-active" : ""}`}
                onClick={() => selectTab(item.id)}
              >
                {t(item.labelKey)}
              </button>
            ))}
          </div>

          <div
            id="panel-roas"
            role="tabpanel"
            aria-labelledby="tab-roas"
            hidden={tab !== "roas"}
          >
            {tab === "roas" && <RoasCalculator />}
          </div>
          <div
            id="panel-gtm"
            role="tabpanel"
            aria-labelledby="tab-gtm"
            hidden={tab !== "gtm"}
          >
            {tab === "gtm" && <GtmChecklist />}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
