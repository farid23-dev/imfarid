import { useEffect, useState } from "react";
import Footer from "../components/Footer";
import { cvVersions } from "../data/cvs";
import { useLanguage } from "../i18n/LanguageContext";
import "../styles/cv-page.css";

export default function CvPage() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [activeId, setActiveId] = useState("it");

  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = window.setTimeout(() => setVisible(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  const active = cvVersions.find((cv) => cv.id === activeId) || cvVersions[0];
  const contact = active.contact;

  return (
    <main className={`cv-page ${visible ? "is-visible" : ""}`}>
      <section className="cv-page__hero">
        <div className="cv-page__hero-inner">
          <span className="cv-page__label">{t("cvPage.label")}</span>
          <h1 className="cv-page__title">{t("cvPage.title")}</h1>
          <p className="cv-page__subtitle">{t("cvPage.subtitle")}</p>
        </div>
      </section>

      <section className="cv-page__content">
        <div className="cv-page__content-inner">
          <div className="cv-page__tabs" role="tablist" aria-label={t("cvPage.title")}>
            {cvVersions.map((cv) => {
              const selected = cv.id === activeId;
              return (
                <button
                  key={cv.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`cv-page__tab${selected ? " is-active" : ""}`}
                  onClick={() => setActiveId(cv.id)}
                >
                  <span className="cv-page__tab-title">{t(cv.titleKey)}</span>
                  <span className="cv-page__tab-desc">{t(cv.descKey)}</span>
                </button>
              );
            })}
          </div>

          <article key={active.id} className="cv-doc">
            <header className="cv-doc__header">
              <p className="cv-doc__eyebrow">{t("cvPage.label")}</p>
              <h2 className="cv-doc__name">{active.name}</h2>
              <p className="cv-doc__role">{active.jobTitle}</p>
              <div className="cv-doc__contacts">
                <span>{contact.location}</span>
                <a href={`tel:${contact.phone.replace(/\s+/g, "")}`}>{contact.phone}</a>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                <a href={contact.website} target="_blank" rel="noopener noreferrer">
                  {contact.websiteLabel}
                </a>
                <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
                  {contact.linkedinLabel}
                </a>
                <a href={contact.github} target="_blank" rel="noopener noreferrer">
                  {contact.githubLabel}
                </a>
              </div>
            </header>

            <section className="cv-doc__section">
              <h3>{t("cvPage.summaryTitle")}</h3>
              <p className="cv-doc__summary">{active.summary}</p>
            </section>

            <section className="cv-doc__section">
              <h3>{t("cvPage.experienceTitle")}</h3>
              <div className="cv-doc__timeline">
                {active.experiences.map((exp, index) => (
                  <div key={`${exp.company}-${exp.date}-${index}`} className="cv-doc__job">
                    <div className="cv-doc__job-top">
                      <div>
                        <h4>{exp.position}</h4>
                        <p className="cv-doc__company">{exp.company}</p>
                      </div>
                      <div className="cv-doc__meta">
                        <span>{exp.date}</span>
                        {exp.location ? <span>{exp.location}</span> : null}
                      </div>
                    </div>
                    <ul>
                      {exp.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="cv-doc__section">
              <h3>{t("cvPage.educationTitle")}</h3>
              <div className="cv-doc__edu-list">
                {active.education.map((edu) => (
                  <div key={edu.degree} className="cv-doc__edu">
                    <div>
                      <h4>{edu.degree}</h4>
                      <p>{edu.school}</p>
                    </div>
                    <span>{edu.date}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="cv-doc__section">
              <h3>{t("cvPage.skillsTitle")}</h3>
              <div className="cv-doc__skills">
                {active.skills.map((skill) => (
                  <div key={skill.label} className="cv-doc__skill-group">
                    <h4>{skill.label}</h4>
                    <div className="cv-doc__chips">
                      {skill.items.map((item) => (
                        <span key={item} className="cv-doc__chip">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="cv-doc__section">
              <h3>{t("cvPage.languagesTitle")}</h3>
              <div className="cv-doc__chips">
                {active.languages.map((lang) => (
                  <span key={lang.name} className="cv-doc__chip">
                    {lang.name} · {lang.level}
                  </span>
                ))}
              </div>
            </section>

            <section className="cv-doc__section">
              <h3>{t("cvPage.certsTitle")}</h3>
              <ul className="cv-doc__certs">
                {active.certifications.map((cert) => (
                  <li key={cert}>{cert}</li>
                ))}
              </ul>
            </section>
          </article>
        </div>
      </section>

      <Footer />
    </main>
  );
}
