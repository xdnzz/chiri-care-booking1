import { Fraunces, Geist, Plus_Jakarta_Sans } from "next/font/google";
import type { BrandTypeface } from "@/brand/types";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const typefaceClass: Record<BrandTypeface, string> = {
  serif: `${fraunces.variable} ${plusJakarta.variable}`,
  sans: geist.variable,
};

export function brandTypefaceClass(typeface: BrandTypeface): string {
  return typefaceClass[typeface];
}
