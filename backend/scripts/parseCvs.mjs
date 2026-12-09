import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "../../frontend/public/cv");

function parseCv(html, id, label) {
  const name = html.match(/<h1>(.*?)<\/h1>/)?.[1] || "";
  const jobTitle = html.match(/class="job-title">(.*?)<\/div>/)?.[1] || "";
  const contactBlock = html.match(/class="contact-info">([\s\S]*?)<\/div>/)?.[1] || "";
  const location = contactBlock.split("<span")[0].trim();
  const phone = contactBlock.match(/\+[^<]+/)?.[0]?.trim() || "";
  const email = contactBlock.match(/mailto:([^"]+)/)?.[1] || "";
  const website = contactBlock.match(/href="(https?:\/\/www\.imfarid\.com)"/)?.[1] || "https://www.imfarid.com";
  const websiteLabel = contactBlock.match(/imfarid\.com[^<]*/)?.[0] || "www.imfarid.com";
  const linkedin = contactBlock.match(/href="(https?:\/\/www\.linkedin\.com[^"]+)"/)?.[1] || "";
  const linkedinLabel = contactBlock.match(/linkedin\.com\/in\/[^<]+/)?.[0]?.trim() || "";
  const github = contactBlock.match(/href="(https?:\/\/github\.com[^"]+)"/)?.[1] || "";
  const githubLabel = contactBlock.match(/github\.com\/[^<]+/)?.[0]?.trim() || "";
  const summary = (html.match(/class="summary">\s*([\s\S]*?)\s*<\/p>/)?.[1] || "")
    .replace(/\s+/g, " ")
    .trim();

  const expSection = html.match(/Professional Experience<\/h2>([\s\S]*?)<\/section>/)?.[1] || "";
  const experiences = [];
  const re = /<div class="experience-item">([\s\S]*?)(?=<div class="experience-item">|<\/section>)/g;
  let match;
  while ((match = re.exec(expSection)) !== null) {
    const b = match[1];
    experiences.push({
      company: b.match(/class="company-name">(.*?)<\/span>/)?.[1] || "",
      date: b.match(/class="date">(.*?)<\/span>/)?.[1] || "",
      position: b.match(/class="position">(.*?)<\/div>/)?.[1] || "",
      location: b.match(/class="location">(.*?)<\/div>/)?.[1] || "",
      bullets: [...b.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => x[1].trim()),
    });
  }

  const eduSection = html.match(/>Education<\/h2>([\s\S]*?)<\/section>/)?.[1] || "";
  const education = [...eduSection.matchAll(/<div class="education-item">([\s\S]*?)<div class="school">([\s\S]*?)<\/div>/g)].map(
    (m) => {
      const b = m[1];
      return {
        degree: b.match(/class="degree">(.*?)<\/span>/)?.[1] || "",
        date: b.match(/class="date">(.*?)<\/span>/)?.[1] || "",
        school: m[2].trim(),
      };
    }
  );

  const skillsSection = html.match(/Technical Skills<\/h2>([\s\S]*?)<\/section>/)?.[1] || "";
  const skills = [
    ...skillsSection.matchAll(
      /class="skills-label">(.*?)<\/span>[\s\S]*?class="skills-list">(.*?)<\/span>/g
    ),
  ].map((m) => ({
    label: m[1].replace(/:$/, ""),
    items: m[2].trim(),
  }));

  const langSection = html.match(/>Languages<\/h2>([\s\S]*?)<\/section>/)?.[1] || "";
  const languages = [
    ...langSection.matchAll(
      /<strong>(.*?)<\/strong>\s*<span class="lang-level">\((.*?)\)<\/span>/g
    ),
  ].map((m) => ({
    name: m[1],
    level: m[2],
  }));

  const certSection = html.match(/>Certifications<\/h2>([\s\S]*?)<\/section>/)?.[1] || "";
  const certifications = [...certSection.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) =>
    m[1].trim()
  );

  return {
    id,
    label,
    name,
    jobTitle,
    contact: {
      location,
      phone,
      email,
      website,
      websiteLabel,
      linkedin,
      linkedinLabel,
      github,
      githubLabel,
    },
    summary,
    experiences,
    education,
    skills,
    languages,
    certifications,
  };
}

const it = parseCv(fs.readFileSync(path.join(root, "it-eng.html"), "utf8"), "it", "IT / Full-Stack");
const android = parseCv(
  fs.readFileSync(path.join(root, "android-eng.html"), "utf8"),
  "android",
  "Android"
);
const outPath = path.join(__dirname, "../src/data/defaultCvs.json");
fs.writeFileSync(outPath, JSON.stringify({ it, android }, null, 2));
console.log(
  JSON.stringify(
    {
      it: {
        experiences: it.experiences.length,
        skills: it.skills.length,
        education: it.education.length,
        languages: it.languages.length,
        certifications: it.certifications.length,
      },
      android: {
        experiences: android.experiences.length,
        skills: android.skills.length,
      },
      outPath,
    },
    null,
    2
  )
);
