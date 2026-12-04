export type BrandLayout = "guided-summary" | "inline-slots";

export interface BrandTheme {
  shortName: string;
  layout: BrandLayout;
}

export interface BrandVoice {
  id: string;
  name: string;
  who: string;
  patients: string;
  tone: string;
  keywords: string[];
}

export interface BrandConfig extends BrandVoice, BrandTheme {}
