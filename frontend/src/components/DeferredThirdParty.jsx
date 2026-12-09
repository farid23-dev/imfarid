import { useEffect } from "react";

const GTM_ID = (import.meta.env.VITE_GTM_ID || "").trim();

function runWhenIdle(fn, timeout = 4000) {
  if (typeof window === "undefined") return () => {};

  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(() => fn(), { timeout });
    return () => window.cancelIdleCallback?.(id);
  }

  const id = window.setTimeout(fn, Math.min(timeout, 2000));
  return () => window.clearTimeout(id);
}

function injectGtm(containerId) {
  if (!containerId || window.__imfaridGtmLoaded) return;
  window.__imfaridGtmLoaded = true;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`;
  document.head.appendChild(script);
}

/**
 * Loads optional third-party tags (GTM) only after the browser is idle,
 * so analytics never compete with First Input Delay / INP on first paint.
 */
export default function DeferredThirdParty() {
  useEffect(() => {
    if (!GTM_ID) return undefined;

    let cancelled = false;
    const cancelIdle = runWhenIdle(() => {
      if (cancelled) return;
      injectGtm(GTM_ID);
    });

    return () => {
      cancelled = true;
      cancelIdle();
    };
  }, []);

  if (!GTM_ID) return null;

  return (
    <noscript>
      <iframe
        title="Google Tag Manager"
        src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(GTM_ID)}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
      />
    </noscript>
  );
}
