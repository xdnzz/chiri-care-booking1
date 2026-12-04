import Image from "next/image";

export function AppleEmoji({ unified, className }: { unified: string; className?: string }) {
  return (
    <Image
      src={`https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/${unified}.png`}
      width={20}
      height={20}
      alt=""
      aria-hidden="true"
      unoptimized
      className={className}
    />
  );
}
