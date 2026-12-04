import Link from "next/link";
import { brands } from "@/brand";
import type { BrandConfig } from "@/brand";

export function BrandHeader({ brand }: { brand: BrandConfig }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <div className="min-w-0">
          <p className="truncate font-display text-xl leading-tight text-ink">{brand.name}</p>
          <p className="truncate text-sm text-muted">{brand.keywords.join(" · ")}</p>
        </div>
        <nav
          aria-label="Choose a clinic"
          className="inline-flex shrink-0 rounded-full border border-line bg-canvas p-1"
        >
          {brands.map((item) => {
            const current = item.id === brand.id;
            return (
              <Link
                key={item.id}
                href={`/${item.id}`}
                aria-current={current ? "page" : undefined}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[current=page]:bg-surface aria-[current=page]:text-ink aria-[current=page]:shadow-[0_1px_2px_rgb(15_17_21/0.08)]"
              >
                {item.shortName}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
