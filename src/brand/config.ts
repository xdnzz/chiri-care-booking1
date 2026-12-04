import raw from "@/data/brands.json";
import type { BrandConfig, BrandTheme } from "@/brand/types";

const voices = new Map(raw.brands.map((voice) => [voice.id, voice]));

function withVoice(id: string, theme: BrandTheme): BrandConfig {
  const voice = voices.get(id);
  if (!voice) {
    throw new Error(`Missing brand voice for "${id}". Add it to brands.json.`);
  }
  return { ...voice, ...theme };
}

export const brands: BrandConfig[] = [
  withVoice("maple", { shortName: "Maple", layout: "guided-summary" }),
  withVoice("pulse", { shortName: "Pulse", layout: "guided-summary" }),
];

for (const voice of raw.brands) {
  if (!brands.some((brand) => brand.id === voice.id)) {
    throw new Error(`Missing brand config for "${voice.id}".`);
  }
}

export function getBrand(id: string): BrandConfig | undefined {
  return brands.find((brand) => brand.id === id);
}
