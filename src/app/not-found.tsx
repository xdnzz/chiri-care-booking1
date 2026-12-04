import Link from "next/link";
import { brands } from "@/brand";

export default function NotFound() {
  const clinic = brands[0];
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 px-6">
      <header>
        <h1 className="font-display text-4xl text-ink">We cannot find that clinic</h1>
      </header>
      <p className="text-muted">Choose a clinic to book a visit.</p>
      <nav aria-label="Choose a clinic">
        <Link
          href={`/${clinic.id}`}
          className="inline-flex min-h-[var(--brand-control)] w-fit items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-ring"
        >
          Go to {clinic.shortName}
        </Link>
      </nav>
    </main>
  );
}
