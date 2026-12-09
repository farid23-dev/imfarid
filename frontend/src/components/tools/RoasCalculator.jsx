import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageContext";
import {
  clampMargin,
  computeRoasMetrics,
  formatMoney,
  formatRoas,
  parsePositive,
} from "../../utils/roasMath";

export default function RoasCalculator() {
  const { t } = useLanguage();
  const [aov, setAov] = useState("80");
  const [margin, setMargin] = useState("40");
  const [spend, setSpend] = useState("5000");
  const [revenue, setRevenue] = useState("14000");

  const metrics = useMemo(() => {
    return computeRoasMetrics({
      aov: parsePositive(aov),
      marginPct: clampMargin(margin),
      spend: parsePositive(spend),
      revenue: parsePositive(revenue),
    });
  }, [aov, margin, spend, revenue]);

  const fields = [
    { id: "aov", label: t("tools.roas.aov"), hint: t("tools.roas.aovHint"), value: aov, set: setAov, step: "1" },
    { id: "margin", label: t("tools.roas.margin"), hint: t("tools.roas.marginHint"), value: margin, set: setMargin, step: "1", suffix: "%" },
    { id: "spend", label: t("tools.roas.spend"), hint: t("tools.roas.spendHint"), value: spend, set: setSpend, step: "100" },
    { id: "revenue", label: t("tools.roas.revenue"), hint: t("tools.roas.revenueHint"), value: revenue, set: setRevenue, step: "100" },
  ];

  return (
    <div className="tools-panel">
      <div className="tools-panel__intro">
        <h2 className="tools-panel__title">{t("tools.roas.title")}</h2>
        <p className="tools-panel__text">{t("tools.roas.text")}</p>
      </div>

      <form className="tools-calc" onSubmit={(e) => e.preventDefault()}>
        <div className="tools-calc__fields">
          {fields.map((field) => (
            <label key={field.id} className="tools-field" htmlFor={field.id}>
              <span className="tools-field__label">{field.label}</span>
              <span className="tools-field__control">
                <input
                  id={field.id}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step={field.step}
                  value={field.value}
                  onChange={(e) => field.set(e.target.value)}
                  aria-describedby={`${field.id}-hint`}
                />
                {field.suffix && <span className="tools-field__suffix">{field.suffix}</span>}
              </span>
              <span id={`${field.id}-hint`} className="tools-field__hint">
                {field.hint}
              </span>
            </label>
          ))}
        </div>

        <div className="tools-calc__results" aria-live="polite">
          <div className="tools-stat">
            <span className="tools-stat__label">{t("tools.roas.breakEvenCpa")}</span>
            <strong className="tools-stat__value">{formatMoney(metrics.breakEvenCpa)}</strong>
            <span className="tools-stat__note">{t("tools.roas.breakEvenCpaNote")}</span>
          </div>
          <div className="tools-stat">
            <span className="tools-stat__label">{t("tools.roas.breakEvenRoas")}</span>
            <strong className="tools-stat__value">{formatRoas(metrics.breakEvenRoas)}</strong>
            <span className="tools-stat__note">{t("tools.roas.breakEvenRoasNote")}</span>
          </div>
          <div className="tools-stat">
            <span className="tools-stat__label">{t("tools.roas.currentRoas")}</span>
            <strong className="tools-stat__value">{formatRoas(metrics.currentRoas)}</strong>
            <span className="tools-stat__note">
              {metrics.isAboveBreakEven == null
                ? t("tools.roas.currentRoasNote")
                : metrics.isAboveBreakEven
                  ? t("tools.roas.aboveBreakEven")
                  : t("tools.roas.belowBreakEven")}
            </span>
          </div>
          <div className="tools-stat">
            <span className="tools-stat__label">{t("tools.roas.profit")}</span>
            <strong
              className={`tools-stat__value${
                metrics.estimatedProfit != null && metrics.estimatedProfit < 0
                  ? " is-negative"
                  : ""
              }`}
            >
              {formatMoney(metrics.estimatedProfit)}
            </strong>
            <span className="tools-stat__note">{t("tools.roas.profitNote")}</span>
          </div>
        </div>
      </form>

      <div className="tools-panel__cta">
        <p>{t("tools.roas.ctaText")}</p>
        <Link to="/contact?intent=ads" className="tools-panel__btn">
          {t("cta.ads")}
        </Link>
      </div>
    </div>
  );
}
