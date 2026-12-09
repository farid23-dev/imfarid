import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { renderCvHtml } from "./cvHtml.js";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const storeFile = path.join(__dirname, "../data/cvs.json");
const defaultCvs = require("../data/defaultCvs.json");

const VALID_IDS = ["it", "android"];
const FILE_NAMES = {
  it: "it-eng.html",
  android: "android-eng.html",
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const loadStore = () => {
  try {
    if (fs.existsSync(storeFile)) {
      const data = JSON.parse(fs.readFileSync(storeFile, "utf8"));
      return {
        it: data.it ? { ...clone(defaultCvs.it), ...data.it, id: "it" } : clone(defaultCvs.it),
        android: data.android
          ? { ...clone(defaultCvs.android), ...data.android, id: "android" }
          : clone(defaultCvs.android),
      };
    }
  } catch (error) {
    console.warn("Failed to load CV store:", error.message);
  }
  return clone(defaultCvs);
};

const saveStore = (data) => {
  const dir = path.dirname(storeFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(storeFile, JSON.stringify(data, null, 2), "utf8");
};

let cvs = loadStore();

const resolvePublicDirs = () => {
  const dirs = [];
  if (process.env.CV_PUBLIC_DIR) dirs.push(process.env.CV_PUBLIC_DIR);

  // Local Vite public folder
  dirs.push(path.join(__dirname, "../../../frontend/public/cv"));

  // Common VPS nginx root
  dirs.push("/var/www/imfarid/cv");

  return [...new Set(dirs.filter(Boolean))];
};

const writePublicHtml = (id, cv) => {
  const html = renderCvHtml(cv);
  const fileName = FILE_NAMES[id];
  for (const dir of resolvePublicDirs()) {
    try {
      if (!fs.existsSync(dir)) {
        // Only create when parent exists (avoid creating /var/www locally)
        const parent = path.dirname(dir);
        if (!fs.existsSync(parent)) continue;
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(path.join(dir, fileName), html, "utf8");
    } catch (error) {
      console.warn(`Could not write CV HTML to ${dir}:`, error.message);
    }
  }
};

export const listCvs = () =>
  VALID_IDS.map((id) => ({
    id,
    label: cvs[id]?.label || id,
    name: cvs[id]?.name || "",
    jobTitle: cvs[id]?.jobTitle || "",
    updatedAt: cvs[id]?.updatedAt || null,
  }));

export const getCv = (id) => {
  if (!VALID_IDS.includes(id)) return null;
  return clone(cvs[id]);
};

export const getCvHtml = (id) => {
  const cv = getCv(id);
  if (!cv) return null;
  return renderCvHtml(cv);
};

const normalizeCv = (id, incoming) => {
  const base = clone(defaultCvs[id]);
  const next = {
    ...base,
    ...incoming,
    id,
    label: incoming.label || base.label,
    name: String(incoming.name ?? base.name).trim(),
    jobTitle: String(incoming.jobTitle ?? base.jobTitle).trim(),
    summary: String(incoming.summary ?? "").trim(),
    contact: {
      ...base.contact,
      ...(incoming.contact || {}),
    },
    experiences: Array.isArray(incoming.experiences)
      ? incoming.experiences.map((exp) => ({
          company: String(exp.company || "").trim(),
          date: String(exp.date || "").trim(),
          position: String(exp.position || "").trim(),
          location: String(exp.location || "").trim(),
          bullets: Array.isArray(exp.bullets)
            ? exp.bullets.map((b) => String(b || "").trim()).filter(Boolean)
            : String(exp.bullets || "")
                .split("\n")
                .map((b) => b.trim())
                .filter(Boolean),
        }))
      : [],
    education: Array.isArray(incoming.education)
      ? incoming.education.map((edu) => ({
          degree: String(edu.degree || "").trim(),
          date: String(edu.date || "").trim(),
          school: String(edu.school || "").trim(),
        }))
      : [],
    skills: Array.isArray(incoming.skills)
      ? incoming.skills.map((skill) => ({
          label: String(skill.label || "").trim().replace(/:$/, ""),
          items: String(skill.items || "").trim(),
        }))
      : [],
    languages: Array.isArray(incoming.languages)
      ? incoming.languages.map((lang) => ({
          name: String(lang.name || "").trim(),
          level: String(lang.level || "").trim(),
        }))
      : [],
    certifications: Array.isArray(incoming.certifications)
      ? incoming.certifications.map((c) => String(c || "").trim()).filter(Boolean)
      : [],
    updatedAt: new Date().toISOString(),
  };

  for (const key of Object.keys(next.contact)) {
    next.contact[key] = String(next.contact[key] ?? "").trim();
  }

  return next;
};

export const saveCv = (id, payload) => {
  if (!VALID_IDS.includes(id)) {
    throw new Error("Invalid CV id");
  }
  const next = normalizeCv(id, payload || {});
  if (!next.name) throw new Error("Name is required");
  if (!next.jobTitle) throw new Error("Job title is required");

  cvs = { ...cvs, [id]: next };
  saveStore(cvs);
  writePublicHtml(id, next);
  return clone(next);
};

export const VALID_CV_IDS = VALID_IDS;
