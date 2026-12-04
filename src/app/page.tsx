import Link from "next/link";
import { brands } from "@/brand";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 px-6">
      <header>
        <h1 className="font-display text-4xl">Choose a clinic</h1>
      </header>
      <nav aria-label="Choose a clinic" className="flex flex-wrap gap-2">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            href={`/${brand.id}`}
            className="inline-flex min-h-[var(--brand-control)] items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-ring"
          >
            {brand.shortName}
          </Link>
        ))}
      </nav>
    </main>
  );
}
