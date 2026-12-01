"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PendingLabel } from "./PendingLabel";

const TABS = [
  { href: "/admin", label: "Designs" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/designs/new", label: "+ New design" },
];

type Access = "checking" | "admin" | "not-admin";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [access, setAccess] = useState<Access>("checking");

  useEffect(() => {
    const supabase = createClient();
    supabase.rpc("is_admin").then(({ data, error }) => {
      setAccess(!error && data === true ? "admin" : "not-admin");
    });
  }, []);

  async function logout() {
    await createClient().auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <>
      <header className="flex items-center justify-between bg-brand px-4 py-3 text-white">
        <div className="flex flex-col leading-tight">
          <span className="text-lg font-bold">Admin panel</span>
          <span className="text-xs text-[#bfe6f5]">Raj Graphics · only you can see this</span>
        </div>
        <div className="flex gap-2">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-lg border border-white/40 px-3 text-sm font-semibold text-white">
            View site ↗
          </a>
          <button onClick={logout} className="min-h-11 rounded-lg border border-white/40 px-3 text-sm font-semibold">
            Log out
          </button>
        </div>
      </header>

      <Suspense fallback={<Tabs active="" />}>
        <TabsWithPath />
      </Suspense>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-16 pt-3">
        {access === "checking" && <p className="text-muted">Checking access…</p>}
        {access === "not-admin" && (
          <div className="rounded-xl border border-offer/30 bg-white p-4">
            <p className="font-semibold text-offer">This account is not an admin.</p>
            <p className="mt-1 text-sm text-muted">
              Add it to the <code>admins</code> table in Supabase (README step 4), then refresh this page.
            </p>
          </div>
        )}
        {access === "admin" && children}
      </main>
    </>
  );
}

function TabsWithPath() {
  return <Tabs active={usePathname()} />;
}

function Tabs({ active }: { active: string }) {
  return (
    <nav className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-2 px-4 pt-3">
      {TABS.map((t) => {
        const on = active === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={
              "flex min-h-11 items-center justify-center rounded-lg border text-center text-sm font-bold " +
              (on ? "border-brand bg-brand text-white" : "border-line bg-white text-brand")
            }
          >
            <PendingLabel>{t.label}</PendingLabel>
          </Link>
        );
      })}
    </nav>
  );
}
