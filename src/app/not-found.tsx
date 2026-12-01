import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <Image src="/logo.png" alt="Raj Graphics" width={140} height={74} />
      <h1 className="text-xl font-bold">Page not found</h1>
      <p className="text-muted">This design or page is not available. · આ પેજ ઉપલબ્ધ નથી.</p>
      <Link href="/" className="mt-2 flex min-h-12 items-center rounded-full bg-brand px-6 font-bold text-white">
        Go to home page
      </Link>
    </main>
  );
}
