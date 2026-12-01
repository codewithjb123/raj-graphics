import { t, type Lang } from "@/lib/i18n";
import { whatsappLink } from "@/lib/pricing";
import { ChatIcon } from "./Icons";

/**
 * Green WhatsApp button. `floating`: on phones a wide bar at the bottom,
 * on computers a small pill in the bottom-right corner.
 */
export function WhatsAppButton({ lang, code, floating = false }: { lang: Lang; code?: string; floating?: boolean }) {
  const label = code ? t(lang, "enquireOnWhatsApp") : t(lang, "chatOnWhatsApp");
  const link = whatsappLink(code);

  if (!floating) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-base font-bold text-white shadow-lg shadow-ink/20"
      >
        <ChatIcon />
        {label}
      </a>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:px-0 sm:pb-0">
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto mx-auto flex min-h-12 w-full max-w-md items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-base font-bold text-white shadow-xl shadow-ink/25 sm:w-auto"
      >
        <ChatIcon />
        {label}
      </a>
    </div>
  );
}
