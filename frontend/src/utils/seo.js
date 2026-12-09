import { SOCIAL_LINKS } from "../constants/social";

const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://imfarid.com").replace(/\/$/, "");
const DEFAULT_IMAGE = `${SITE_URL}/og-home.png`;

export const OG_IMAGES = {
  home: "/og-home.png",
  services: "/og-services.png",
  projects: "/og-projects.png",
  default: "/og-home.png",
};

const KNOWS_ABOUT = [
  "Next.js",
  "React",
  "PHP",
  "Kotlin",
  "Google Ads",
  "Google Tag Manager",
  "Node.js",
  "Conversion API",
  "Android",
  "Full-stack development",
  "Performance marketing",
];

const SAME_AS = [
  SOCIAL_LINKS.github,
  SOCIAL_LINKS.linkedin,
  SOCIAL_LINKS.telegram,
  "https://imfarid.com/",
].filter(Boolean);

const upsertMeta = (attr, key, content) => {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const upsertLink = (rel, href) => {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

const upsertJsonLd = (id, data) => {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
};

export function getSiteUrl() {
  return SITE_URL;
}

/** Normalize path for canonical URLs: no trailing slash except root. */
export function canonicalPath(path = "/") {
  const raw = String(path || "/").split("?")[0].split("#")[0] || "/";
  if (raw === "/" || raw === "") return "/";
  return raw.replace(/\/+$/, "");
}

export function absoluteUrl(pathOrUrl = "/") {
  if (!pathOrUrl) return `${SITE_URL}/`;
  if (/^https?:\/\//i.test(pathOrUrl)) {
    try {
      const u = new URL(pathOrUrl);
      u.protocol = "https:";
      u.hostname = "imfarid.com";
      u.hash = "";
      const path = canonicalPath(u.pathname);
      return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}${u.search}`;
    } catch {
      return pathOrUrl;
    }
  }
  const path = canonicalPath(pathOrUrl);
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

export function buildStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: "Farid Ismayilov",
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/og-home.png`,
        jobTitle: "Full-Stack Developer & Google Ads Specialist",
        description:
          "Full-stack web developer and Google Ads media buyer based in Baku, Azerbaijan.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Baku",
          addressCountry: "AZ",
        },
        sameAs: SAME_AS,
        knowsAbout: KNOWS_ABOUT,
        knowsLanguage: ["en", "az", "ru", "tr"],
      },
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#professional-service`,
        name: "Farid Ismayilov — Web Development & Google Ads",
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/og-services.png`,
        description:
          "Professional web development, Google Ads media buying, conversion tracking, and IT operations services.",
        provider: { "@id": `${SITE_URL}/#person` },
        areaServed: "Worldwide",
        serviceType: [
          "Full-stack web development",
          "Google Ads management",
          "Google Tag Manager & Conversion API setup",
          "Android development",
          "IT operations & hosting",
        ],
        knowsAbout: KNOWS_ABOUT,
        sameAs: SAME_AS,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: "imfarid.com",
        publisher: { "@id": `${SITE_URL}/#person` },
        inLanguage: ["en", "az"],
      },
    ],
  };
}

/**
 * Updates document title + meta/OG tags in the browser.
 * Layout/visual UI is unchanged; tab title and share metadata update only.
 */
export function applyPageMeta({
  title,
  description,
  path,
  image,
  type = "website",
  noindex = false,
} = {}) {
  if (title) document.title = title;

  if (description) {
    upsertMeta("name", "description", description);
    upsertMeta("property", "og:description", description);
    upsertMeta("name", "twitter:description", description);
  }

  if (title) {
    upsertMeta("property", "og:title", title);
    upsertMeta("name", "twitter:title", title);
  }

  const url = absoluteUrl(path || window.location.pathname);
  upsertMeta("property", "og:url", url);
  upsertLink("canonical", url);

  const imageUrl = absoluteUrl(image || DEFAULT_IMAGE);
  upsertMeta("property", "og:image", imageUrl);
  upsertMeta("property", "og:image:width", "1200");
  upsertMeta("property", "og:image:height", "630");
  upsertMeta("property", "og:image:alt", title || "Farid Ismayilov");
  upsertMeta("name", "twitter:image", imageUrl);
  upsertMeta("property", "og:type", type);
  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("property", "og:site_name", "imfarid.com");
  upsertMeta("property", "og:locale", "en_US");

  upsertMeta(
    "name",
    "robots",
    noindex ? "noindex, nofollow" : "index, follow"
  );

  upsertJsonLd("imfarid-jsonld", buildStructuredData());
}
