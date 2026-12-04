import { AppleEmoji } from "@/components/apple-emoji";

const unified: Record<string, string> = {
  head: "1f9e0",
  eyes: "1f441-fe0f",
  "ear-nose-throat": "1f442",
  chest: "2764-fe0f",
  abdomen: "1f922",
  back: "1f9b4",
  "arms-hands": "270b",
  "legs-feet": "1f9b6",
  skin: "1fa79",
  pelvis: "1f4a7",
  mind: "1f634",
  mouth: "1f9b7",
  general: "1f9cd",
};

export function AreaIcon({ id, className }: { id: string; className?: string }) {
  const code = unified[id];
  if (!code) return null;
  return <AppleEmoji unified={code} className={className} />;
}
