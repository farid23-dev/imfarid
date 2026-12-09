import { useEffect, useState } from "react";
import { fetchCv, saveCv } from "../../api/admin";

const VERSIONS = [
  { id: "it", label: "IT / Full-Stack" },
  { id: "android", label: "Android" },
];

const emptyExperience = () => ({
  company: "",
  date: "",
  position: "",
  location: "",
  bullets: [""],
});

const emptyEducation = () => ({ degree: "", date: "", school: "" });
const emptySkill = () => ({ label: "", items: "" });
const emptyLanguage = () => ({ name: "", level: "" });

function moveItem(list, index, direction) {
  const next = [...list];
  const target = index + direction;
  if (target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function AdminCv() {
  const [version, setVersion] = useState("it");
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async (id) => {
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const data = await fetchCv(id);
      setForm({
        ...data,
        experiences: (data.experiences || []).map((exp) => ({
          ...exp,
          bullets: exp.bullets?.length ? exp.bullets : [""],
        })),
        certifications: data.certifications?.length ? data.certifications : [""],
      });
    } catch (err) {
      setError(err.message || "Failed to load CV");
      setForm(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(version);
  }, [version]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateContact = (key, value) => {
    setForm((prev) => ({
      ...prev,
      contact: { ...prev.contact, [key]: value },
    }));
  };

  const updateListItem = (listKey, index, patch) => {
    setForm((prev) => {
      const list = [...(prev[listKey] || [])];
      list[index] = { ...list[index], ...patch };
      return { ...prev, [listKey]: list };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const payload = {
        ...form,
        experiences: (form.experiences || []).map((exp) => ({
          ...exp,
          bullets: (exp.bullets || []).map((b) => b.trim()).filter(Boolean),
        })),
        certifications: (form.certifications || []).map((c) => c.trim()).filter(Boolean),
      };
      const saved = await saveCv(version, payload);
      setForm({
        ...saved,
        experiences: (saved.experiences || []).map((exp) => ({
          ...exp,
          bullets: exp.bullets?.length ? exp.bullets : [""],
        })),
        certifications: saved.certifications?.length ? saved.certifications : [""],
      });
      setMessage("CV saved. Public /cv page and HTML files are updated.");
    } catch (err) {
      setError(err.message || "Failed to save CV");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="admin-page">
        <div className="admin-page__header">
          <h1>CV Editor</h1>
        </div>
        {error ? <p className="admin-form__error">{error}</p> : null}
        <div className="admin-page__loading">{loading ? "Loading..." : "No CV data"}</div>
      </div>
    );
  }

  const previewHref = `/cv/${version === "it" ? "it-eng" : "android-eng"}.html`;

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>CV Editor</h1>
          <p>Edit English CV content for both versions. Changes publish immediately.</p>
        </div>
        <div className="admin-page__header-actions">
          <a href={previewHref} target="_blank" rel="noopener noreferrer" className="admin-btn">
            Preview HTML
          </a>
          <a href="/cv" target="_blank" rel="noopener noreferrer" className="admin-btn">
            Open /cv
          </a>
        </div>
      </div>

      <div className="admin-cv-tabs" role="tablist">
        {VERSIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={version === item.id}
            className={`admin-cv-tabs__btn${version === item.id ? " is-active" : ""}`}
            onClick={() => setVersion(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {message ? <p className="admin-cv-banner admin-cv-banner--ok">{message}</p> : null}
      {error ? <p className="admin-cv-banner admin-cv-banner--error">{error}</p> : null}

      <form className="admin-cv-form" onSubmit={handleSave}>
        <section className="admin-section">
          <div className="admin-section__header">
            <h2>Header</h2>
          </div>
          <div className="admin-form">
            <div className="admin-form__row">
              <div className="admin-form__field">
                <label htmlFor="cv-name">Full name</label>
                <input
                  id="cv-name"
                  value={form.name || ""}
                  onChange={(e) => updateField("name", e.target.value)}
                  required
                />
              </div>
              <div className="admin-form__field">
                <label htmlFor="cv-title">Job title line</label>
                <input
                  id="cv-title"
                  value={form.jobTitle || ""}
                  onChange={(e) => updateField("jobTitle", e.target.value)}
                  required
                />
              </div>
            </div>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section__header">
            <h2>Contact</h2>
          </div>
          <div className="admin-form">
            <div className="admin-form__row">
              {[
                ["location", "Location"],
                ["phone", "Phone"],
                ["email", "Email"],
                ["website", "Website URL"],
                ["websiteLabel", "Website label"],
                ["linkedin", "LinkedIn URL"],
                ["linkedinLabel", "LinkedIn label"],
                ["github", "GitHub URL"],
                ["githubLabel", "GitHub label"],
              ].map(([key, label]) => (
                <div key={key} className="admin-form__field">
                  <label htmlFor={`cv-contact-${key}`}>{label}</label>
                  <input
                    id={`cv-contact-${key}`}
                    value={form.contact?.[key] || ""}
                    onChange={(e) => updateContact(key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section__header">
            <h2>Professional Summary</h2>
          </div>
          <div className="admin-form">
            <div className="admin-form__field">
              <label htmlFor="cv-summary">Summary</label>
              <textarea
                id="cv-summary"
                rows={5}
                value={form.summary || ""}
                onChange={(e) => updateField("summary", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section__header">
            <h2>Professional Experience</h2>
            <button
              type="button"
              className="admin-btn admin-btn--small"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  experiences: [emptyExperience(), ...(prev.experiences || [])],
                }))
              }
            >
              Add experience
            </button>
          </div>
          <div className="admin-form">
            {(form.experiences || []).map((exp, index) => (
              <div key={`exp-${index}`} className="admin-cv-block">
                <div className="admin-cv-block__toolbar">
                  <strong>Experience #{index + 1}</strong>
                  <div className="admin-table__actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn--small"
                      onClick={() => updateField("experiences", moveItem(form.experiences, index, -1))}
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--small"
                      onClick={() => updateField("experiences", moveItem(form.experiences, index, 1))}
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--small admin-btn--danger"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          experiences: prev.experiences.filter((_, i) => i !== index),
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="admin-form__row">
                  <div className="admin-form__field">
                    <label>Company</label>
                    <input
                      value={exp.company}
                      onChange={(e) => updateListItem("experiences", index, { company: e.target.value })}
                    />
                  </div>
                  <div className="admin-form__field">
                    <label>Date</label>
                    <input
                      value={exp.date}
                      onChange={(e) => updateListItem("experiences", index, { date: e.target.value })}
                    />
                  </div>
                  <div className="admin-form__field">
                    <label>Position</label>
                    <input
                      value={exp.position}
                      onChange={(e) => updateListItem("experiences", index, { position: e.target.value })}
                    />
                  </div>
                  <div className="admin-form__field">
                    <label>Location</label>
                    <input
                      value={exp.location}
                      onChange={(e) => updateListItem("experiences", index, { location: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-form__field">
                  <label>Bullet points (one per line)</label>
                  <textarea
                    rows={4}
                    value={(exp.bullets || []).join("\n")}
                    onChange={(e) =>
                      updateListItem("experiences", index, {
                        bullets: e.target.value.split("\n"),
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section__header">
            <h2>Education</h2>
            <button
              type="button"
              className="admin-btn admin-btn--small"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  education: [...(prev.education || []), emptyEducation()],
                }))
              }
            >
              Add education
            </button>
          </div>
          <div className="admin-form">
            {(form.education || []).map((edu, index) => (
              <div key={`edu-${index}`} className="admin-cv-block">
                <div className="admin-cv-block__toolbar">
                  <strong>Education #{index + 1}</strong>
                  <button
                    type="button"
                    className="admin-btn admin-btn--small admin-btn--danger"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        education: prev.education.filter((_, i) => i !== index),
                      }))
                    }
                  >
                    Remove
                  </button>
                </div>
                <div className="admin-form__row">
                  <div className="admin-form__field">
                    <label>Degree</label>
                    <input
                      value={edu.degree}
                      onChange={(e) => updateListItem("education", index, { degree: e.target.value })}
                    />
                  </div>
                  <div className="admin-form__field">
                    <label>Date</label>
                    <input
                      value={edu.date}
                      onChange={(e) => updateListItem("education", index, { date: e.target.value })}
                    />
                  </div>
                </div>
                <div className="admin-form__field">
                  <label>School</label>
                  <input
                    value={edu.school}
                    onChange={(e) => updateListItem("education", index, { school: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section__header">
            <h2>Technical Skills</h2>
            <button
              type="button"
              className="admin-btn admin-btn--small"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  skills: [...(prev.skills || []), emptySkill()],
                }))
              }
            >
              Add skill group
            </button>
          </div>
          <div className="admin-form">
            {(form.skills || []).map((skill, index) => (
              <div key={`skill-${index}`} className="admin-cv-block">
                <div className="admin-cv-block__toolbar">
                  <strong>Skill group #{index + 1}</strong>
                  <div className="admin-table__actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn--small"
                      onClick={() => updateField("skills", moveItem(form.skills, index, -1))}
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--small"
                      onClick={() => updateField("skills", moveItem(form.skills, index, 1))}
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--small admin-btn--danger"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          skills: prev.skills.filter((_, i) => i !== index),
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="admin-form__row">
                  <div className="admin-form__field">
                    <label>Category label</label>
                    <input
                      value={skill.label}
                      onChange={(e) => updateListItem("skills", index, { label: e.target.value })}
                      placeholder="e.g. Programming Languages"
                    />
                  </div>
                  <div className="admin-form__field">
                    <label>Items</label>
                    <input
                      value={skill.items}
                      onChange={(e) => updateListItem("skills", index, { items: e.target.value })}
                      placeholder="Comma-separated list"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section__header">
            <h2>Languages</h2>
            <button
              type="button"
              className="admin-btn admin-btn--small"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  languages: [...(prev.languages || []), emptyLanguage()],
                }))
              }
            >
              Add language
            </button>
          </div>
          <div className="admin-form">
            {(form.languages || []).map((lang, index) => (
              <div key={`lang-${index}`} className="admin-cv-block">
                <div className="admin-form__row">
                  <div className="admin-form__field">
                    <label>Language</label>
                    <input
                      value={lang.name}
                      onChange={(e) => updateListItem("languages", index, { name: e.target.value })}
                    />
                  </div>
                  <div className="admin-form__field">
                    <label>Level</label>
                    <input
                      value={lang.level}
                      onChange={(e) => updateListItem("languages", index, { level: e.target.value })}
                      placeholder="e.g. Native"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn--small admin-btn--danger"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      languages: prev.languages.filter((_, i) => i !== index),
                    }))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-section">
          <div className="admin-section__header">
            <h2>Certifications</h2>
            <button
              type="button"
              className="admin-btn admin-btn--small"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  certifications: [...(prev.certifications || []), ""],
                }))
              }
            >
              Add certification
            </button>
          </div>
          <div className="admin-form">
            {(form.certifications || []).map((cert, index) => (
              <div key={`cert-${index}`} className="admin-cv-block admin-cv-block--row">
                <div className="admin-form__field" style={{ flex: 1, marginBottom: 0 }}>
                  <label>Certification #{index + 1}</label>
                  <input
                    value={cert}
                    onChange={(e) => {
                      const next = [...form.certifications];
                      next[index] = e.target.value;
                      updateField("certifications", next);
                    }}
                  />
                </div>
                <button
                  type="button"
                  className="admin-btn admin-btn--small admin-btn--danger"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      certifications: prev.certifications.filter((_, i) => i !== index),
                    }))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="admin-form__actions admin-cv-form__actions">
          <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
            {saving ? "Saving..." : "Save CV"}
          </button>
        </div>
      </form>
    </div>
  );
}
