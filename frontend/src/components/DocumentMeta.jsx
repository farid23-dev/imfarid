import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import { applyPageMeta, OG_IMAGES, canonicalPath } from "../utils/seo";

const ROUTE_KEYS = {
  "/": "home",
  "/about": "about",
  "/services": "services",
  "/tools": "tools",
  "/projects": "projects",
  "/contact": "contact",
  "/blog": "blog",
  "/cv": "cv",
};

const ROUTE_OG_IMAGE = {
  "/": OG_IMAGES.home,
  "/services": OG_IMAGES.services,
  "/projects": OG_IMAGES.projects,
};

/**
 * Sets per-route document title / meta / JSON-LD. Does not change page layout.
 */
export default function DocumentMeta() {
  const { pathname } = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    const path = canonicalPath(pathname);

    if (path.startsWith("/admin")) {
      applyPageMeta({
        title: t("seo.adminTitle"),
        description: t("seo.defaultDescription"),
        path,
        noindex: true,
      });
      return;
    }

    // Blog posts set their own meta when content loads
    if (path.startsWith("/blog/") && path !== "/blog") {
      applyPageMeta({
        title: t("seo.blogPostFallbackTitle"),
        description: t("seo.blog.description"),
        path,
        type: "article",
        image: OG_IMAGES.default,
      });
      return;
    }

    const key = ROUTE_KEYS[path];
    if (!key) {
      applyPageMeta({
        title: `${t("errors.notFoundTitle")} — Farid Ismayilov`,
        description: t("errors.notFoundText"),
        path,
        noindex: true,
        image: OG_IMAGES.default,
      });
      return;
    }

    applyPageMeta({
      title: t(`seo.${key}.title`),
      description: t(`seo.${key}.description`),
      path,
      image: ROUTE_OG_IMAGE[path] || OG_IMAGES.default,
    });
  }, [pathname, t]);

  return null;
}
