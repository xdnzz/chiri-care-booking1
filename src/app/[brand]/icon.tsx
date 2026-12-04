import { brands } from "@/brand";
import { brandIcon, iconContentType, iconResponse, iconSize } from "@/app/icon-mark";

export const size = iconSize;
export const contentType = iconContentType;

export function generateStaticParams() {
  return brands.map((brand) => ({ brand: brand.id }));
}

export default async function Icon({ params }: { params: Promise<{ brand: string }> }) {
  const { brand } = await params;
  return iconResponse(brandIcon(brand));
}
