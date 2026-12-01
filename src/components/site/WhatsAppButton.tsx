import { t, type Lang } from "@/lib/i18n";
import type { DesignForMessage } from "@/lib/whatsapp";
import { ChatIcon } from "./Icons";
import { WhatsAppLink } from "./WhatsAppLink";

/**
 * Green WhatsApp button. Opens the WhatsApp app on phones and WhatsApp Web
 * on computers, with the design's details and link already typed.
 * `floating`: a small pill in the bottom-right corner that moves up above
 * Netlify's badge when the badge is showing (see BadgeOffset).
 */
export function WhatsAppButton({
  lang,
  design,
  floating = false,
}: {
  lang: Lang;
  design?: DesignForMessage;
  floating?: boolean;
}) {
  const label = design ? t(lang, "enquireOnWhatsApp") : t(lang, "chatOnWhatsApp");

  if (!floating) {
    return (
      <WhatsAppLink
        design={design}
        className="flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-base font-bold text-white shadow-lg shadow-whatsapp/30"
      >
        <ChatIcon />
        {label}
      </WhatsAppLink>
    );
  }

  return (
    <div
      className="fixed right-4 z-30 transition-[bottom] duration-300 sm:right-6"
      style={{ bottom: "calc(max(1rem, env(safe-area-inset-bottom)) + var(--badge-offset, 0px))" }}
    >
      <WhatsAppLink
        design={design}
        ariaLabel={label}
        className="flex min-h-13 items-center gap-2 rounded-full bg-whatsapp py-3 pl-4 pr-5 text-[15px] font-bold text-white shadow-xl shadow-ink/30 ring-2 ring-white"
      >
        <ChatIcon size={22} />
        <span className="sm:hidden">WhatsApp</span>
        <span className="hidden sm:inline">{label}</span>
      </WhatsAppLink>
    </div>
  );
}
