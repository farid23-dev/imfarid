const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const CV_CSS = `*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI',Arial,sans-serif;background-color:#ffffff;color:#1e293b;line-height:1.6;padding:40px 20px}
.cv-container{max-width:850px;margin:0 auto;background:#ffffff}
header{border-bottom:2px solid #1e3a5f;padding-bottom:20px;margin-bottom:25px;text-align:center}
h1{font-size:32px;font-weight:700;letter-spacing:1px;margin-bottom:6px;color:#1e293b}
.job-title{font-size:16px;font-weight:500;color:#1e3a5f;margin-bottom:15px;letter-spacing:.5px}
.contact-info{font-size:14px;color:#475569;line-height:1.8}
.contact-info a{color:#1e3a5f;text-decoration:none;word-break:break-word}
.contact-divider{color:#94a3b8;margin:0 10px}
.content{padding:0}
section{margin-bottom:25px}
header,.experience-item,.education-item{page-break-inside:avoid}
h2{font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;color:#1e3a5f;padding-bottom:8px;margin-bottom:15px;border-bottom:1px solid #e2e8f0}
.summary{font-size:14px;color:#475569;text-align:justify}
.experience-item{margin-bottom:20px;padding-left:14px;border-left:2px solid #1e3a5f}
.experience-header{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:10px;margin-bottom:4px}
.company-name{font-weight:700;font-size:15px;color:#1e293b}
.date{font-size:13px;color:#64748b;font-weight:500}
.position{font-weight:600;font-size:14px;color:#334155;margin-bottom:2px}
.location{font-size:12px;color:#64748b;margin-bottom:6px}
ul{margin-left:18px;margin-top:6px}
li{font-size:13px;color:#475569;margin-bottom:3px}
.education-item{margin-bottom:14px;padding-left:14px;border-left:2px solid #1e3a5f}
.degree{font-weight:600;font-size:14px;color:#1e293b}
.school{font-size:14px;color:#334155;font-weight:500}
.skills-category{margin-bottom:10px;display:flex;flex-wrap:wrap;gap:6px;align-items:baseline}
.skills-label{font-weight:600;font-size:13px;color:#1e293b;min-width:160px}
.skills-list{font-size:13px;color:#475569;flex:1}
.lang-item{display:inline-block;margin-right:20px;font-size:14px}
.lang-item strong{color:#1e293b}
.lang-level{color:#64748b;font-size:13px}
@media print{@page{size:A4;margin:12mm}body{padding:0!important}section,.experience-item,.education-item,ul,li{break-inside:auto!important;page-break-inside:auto!important}section{page-break-inside:auto!important}.experience-item{page-break-inside:auto!important}h2{break-after:avoid;page-break-after:avoid}h2,.experience-header{break-inside:avoid;page-break-inside:avoid}.cv-container{max-width:100%}}
@media (max-width:600px){body{padding:20px 15px}h1{font-size:26px}.experience-header{flex-direction:column;gap:3px}.skills-category{flex-direction:column;gap:4px}.skills-label{min-width:auto}.contact-divider{margin:0 6px}}`;

export function renderCvHtml(cv) {
  const c = cv?.contact || {};
  const experiences = Array.isArray(cv?.experiences) ? cv.experiences : [];
  const education = Array.isArray(cv?.education) ? cv.education : [];
  const skills = Array.isArray(cv?.skills) ? cv.skills : [];
  const languages = Array.isArray(cv?.languages) ? cv.languages : [];
  const certifications = Array.isArray(cv?.certifications) ? cv.certifications : [];

  const experienceHtml = experiences
    .map(
      (exp) => `
        <div class="experience-item">
          <div class="experience-header">
            <span class="company-name">${escapeHtml(exp.company)}</span>
            <span class="date">${escapeHtml(exp.date)}</span>
          </div>
          <div class="position">${escapeHtml(exp.position)}</div>
          ${exp.location ? `<div class="location">${escapeHtml(exp.location)}</div>` : ""}
          <ul>
            ${(Array.isArray(exp.bullets) ? exp.bullets : [])
              .filter(Boolean)
              .map((b) => `<li>${escapeHtml(b)}</li>`)
              .join("")}
          </ul>
        </div>`
    )
    .join("");

  const educationHtml = education
    .map(
      (edu) => `
        <div class="education-item">
          <div class="experience-header">
            <span class="degree">${escapeHtml(edu.degree)}</span>
            <span class="date">${escapeHtml(edu.date)}</span>
          </div>
          <div class="school">${escapeHtml(edu.school)}</div>
        </div>`
    )
    .join("");

  const skillsHtml = skills
    .map(
      (skill) => `
        <div class="skills-category">
          <span class="skills-label">${escapeHtml(skill.label)}:</span>
          <span class="skills-list">${escapeHtml(skill.items)}</span>
        </div>`
    )
    .join("");

  const languagesHtml = languages
    .map(
      (lang) =>
        `<span class="lang-item"><strong>${escapeHtml(lang.name)}</strong> <span class="lang-level">(${escapeHtml(lang.level)})</span></span>`
    )
    .join("\n          ");

  const certificationsHtml = certifications
    .filter(Boolean)
    .map((cert) => `<li>${escapeHtml(cert)}</li>`)
    .join("");

  const title = escapeHtml(cv?.name || "CV");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} - CV</title>
  <style>
${CV_CSS}
  </style>
</head>
<body>
  <div class="cv-container">
    <header>
      <h1>${escapeHtml(cv?.name)}</h1>
      <div class="job-title">${escapeHtml(cv?.jobTitle)}</div>
      <div class="contact-info">
        ${escapeHtml(c.location)} <span class="contact-divider">|</span>
        ${escapeHtml(c.phone)} <span class="contact-divider">|</span>
        <a href="mailto:${escapeHtml(c.email)}">${escapeHtml(c.email)}</a>
        <br />
        <a href="${escapeHtml(c.website)}">${escapeHtml(c.websiteLabel || c.website)}</a>
        <span class="contact-divider">|</span>
        <a href="${escapeHtml(c.linkedin)}">${escapeHtml(c.linkedinLabel || c.linkedin)}</a>
        <span class="contact-divider">|</span>
        <a href="${escapeHtml(c.github)}">${escapeHtml(c.githubLabel || c.github)}</a>
      </div>
    </header>

    <div class="content">
      <section>
        <h2>Professional Summary</h2>
        <p class="summary">${escapeHtml(cv?.summary)}</p>
      </section>

      <section>
        <h2>Professional Experience</h2>
        ${experienceHtml}
      </section>

      <section>
        <h2>Education</h2>
        ${educationHtml}
      </section>

      <section>
        <h2>Technical Skills</h2>
        ${skillsHtml}
      </section>

      <section>
        <h2>Languages</h2>
        <div>
          ${languagesHtml}
        </div>
      </section>

      <section>
        <h2>Certifications</h2>
        <ul>
          ${certificationsHtml}
        </ul>
      </section>
    </div>
  </div>
</body>
</html>`;
}
