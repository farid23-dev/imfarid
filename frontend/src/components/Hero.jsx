import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import "../styles/hero.css";

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section className="hero">
      <div className="hero__bg">
        <img
          src="/hero-bg.png"
          alt=""
          className="hero__bg-image"
        />
        <div className="hero__overlay" />
        <div className="hero__grid" />
        <div className="hero__orb hero__orb--1" />
        <div className="hero__orb hero__orb--2" />
        <div className="hero__orb hero__orb--3" />
        <div className="hero__glow" />
      </div>

      <div className="hero__inner">
        <p className="hero__eyebrow">
          {t("hero.eyebrow")}
        </p>

        <h1 className="hero__name">
          Farid
        </h1>

        <p className="hero__tagline">
          {t("hero.tagline")}
        </p>

        <div className="hero__cta">
          <Link to="/contact?intent=ads" className="btn btn--primary">
            {t("cta.ads")}
          </Link>
          <Link to="/contact?intent=build" className="btn btn--outline">
            {t("cta.build")}
          </Link>
        </div>
      </div>

      <div className="hero__scroll">
        <span>{t("hero.scroll")}</span>
        <div className="hero__scroll-line" />
      </div>
    </section>
  );
}
