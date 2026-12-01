"use client";

import { useEffect } from "react";

/**
 * Netlify's free plan adds a "Powered by Netlify" badge in the bottom-right
 * corner. This watches for it and sets the CSS variable --badge-offset to its
 * height, so our WhatsApp button and price bar sit just above it instead of
 * being covered. When the badge is gone (turned off, or closed by the
 * visitor) the offset goes back to 0.
 */
export function BadgeOffset() {
  useEffect(() => {
    const root = document.documentElement;

    function update() {
      const badge = document.getElementById("nl-badge-frame") ?? document.querySelector<HTMLElement>(".nl-badge");
      let offset = 0;
      if (badge) {
        const rect = badge.getBoundingClientRect();
        const style = getComputedStyle(badge);
        const visible = rect.height > 0 && rect.width > 0 && style.display !== "none" && style.visibility !== "hidden";
        // Only when it really sits at the bottom of the screen
        if (visible && rect.top > window.innerHeight / 2) {
          offset = Math.max(0, Math.round(window.innerHeight - rect.top)) + 8;
        }
      }
      root.style.setProperty("--badge-offset", `${offset}px`);
    }

    update();
    const observer = new MutationObserver(update);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class", "hidden"] });
    window.addEventListener("resize", update);
    // The badge loads a moment after the page and can change size
    const timer = window.setInterval(update, 1000);
    const stop = window.setTimeout(() => window.clearInterval(timer), 15000);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.clearInterval(timer);
      window.clearTimeout(stop);
    };
  }, []);

  return null;
}
