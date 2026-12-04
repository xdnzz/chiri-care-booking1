export type BrandLayout = "guided-summary" | "inline-slots";

export type BrandTypeface = "serif" | "sans";

export interface BrandCopy {
  introTitle: string;
  introBody: string;
  symptomStartTitle: string;
  symptomStartDetail: string;
  specialtyStartTitle: string;
  specialtyStartDetail: string;
  someoneElseTitle: string;
  someoneElseDetail: string;
  areaHeading: string;
  areaHint: string;
  symptomHeading: string;
  specialtyHeading: string;
  departmentHeading: string;
  scheduleTitle: string;
  scheduleBody: string;
  cliniciansHeading: string;
  summaryTitle: string;
  summaryBody: string;
  bookedTitle: string;
  bookedBody: string;
  prepHeading: string;
  accessHeading: string;
  seeClinicians: string;
  chooseTime: string;
  connectionRetry: string;
}

export interface BrandTheme {
  shortName: string;
  layout: BrandLayout;
  typeface: BrandTypeface;
  copy: BrandCopy;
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
