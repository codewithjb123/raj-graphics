"use client";

import { useLinkStatus } from "next/link";

/**
 * Put inside a <Link>: shows a small spinner while the next page is opening,
 * so the user knows the tap worked.
 */
export function PendingLabel({ children }: { children: React.ReactNode }) {
  const { pending } = useLinkStatus();
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={"rg-spinner transition-opacity " + (pending ? "opacity-100" : "w-0 opacity-0 border-0")}
      />
      {children}
    </span>
  );
}
