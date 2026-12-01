"use client";

import { appLink, buildMessage, isPhoneOrTablet, waMeLink, webLink, type DesignForMessage } from "@/lib/whatsapp";

/**
 * A link that opens the shop's WhatsApp chat directly:
 * the app on phones, WhatsApp Web on computers.
 */
export function WhatsAppLink({
  design,
  className,
  children,
  ariaLabel,
}: {
  design?: DesignForMessage;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}) {
  // Before JavaScript loads, the normal wa.me link still works
  const fallbackHref = waMeLink(buildMessage(design));

  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let "open in new tab" work
    e.preventDefault();
    const pageUrl = design ? `${window.location.origin}/design/${encodeURIComponent(design.code)}` : undefined;
    const text = buildMessage(design, pageUrl);

    if (isPhoneOrTablet(navigator.userAgent, navigator.maxTouchPoints, navigator.platform)) {
      // Open the WhatsApp app. If nothing happens (app not installed), use wa.me after a moment.
      const started = Date.now();
      const fallback = window.setTimeout(() => {
        if (document.visibilityState === "visible" && Date.now() - started < 4000) {
          window.location.href = waMeLink(text);
        }
      }, 1600);
      const cancel = () => {
        if (document.visibilityState === "hidden") window.clearTimeout(fallback);
      };
      document.addEventListener("visibilitychange", cancel, { once: true });
      window.addEventListener("pagehide", () => window.clearTimeout(fallback), { once: true });
      window.location.href = appLink(text);
    } else {
      window.open(webLink(text), "_blank", "noopener,noreferrer");
    }
  }

  return (
    <a href={fallbackHref} onClick={onClick} target="_blank" rel="noopener noreferrer" className={className} aria-label={ariaLabel}>
      {children}
    </a>
  );
}
