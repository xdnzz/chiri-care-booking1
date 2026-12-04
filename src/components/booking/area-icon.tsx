import {
  Bone,
  Ear,
  Eye,
  Footprints,
  Hand,
  HeartPulse,
  Moon,
  PersonStanding,
  ScanFace,
  Smile,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  head: ScanFace,
  eyes: Eye,
  "ear-nose-throat": Ear,
  chest: HeartPulse,
  back: Bone,
  "arms-hands": Hand,
  "legs-feet": Footprints,
  skin: Sparkles,
  mind: Moon,
  mouth: Smile,
  general: PersonStanding,
};

export function AreaIcon({ id, className }: { id: string; className?: string }) {
  const Icon = icons[id];
  if (Icon) {
    return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
  }
  if (id === "abdomen") return <BellyIcon className={className} />;
  if (id === "pelvis") return <PelvisIcon className={className} />;
  return null;
}

function BellyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M12 6.5c3.9 0 7 2.5 7 5.7s-3.1 5.8-7 5.8-7-2.6-7-5.8 3.1-5.7 7-5.7m0 4.1a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7"
      />
    </svg>
  );
}

function PelvisIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M5 6h14v4H5zm0 4h4.2v8H5zm9.8 0H19v8h-4.2z" />
    </svg>
  );
}
