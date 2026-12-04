import type { BrandLayout } from "@/brand";

export function bookingFrame(layout: BrandLayout): string {
  if (layout === "guided-summary") {
    return "mx-auto grid w-full min-w-0 max-w-6xl gap-[var(--brand-gap)] px-4 py-8 sm:px-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start";
  }
  return "mx-auto grid w-full min-w-0 max-w-xl gap-[var(--brand-gap)] px-4 py-6 sm:px-5";
}
