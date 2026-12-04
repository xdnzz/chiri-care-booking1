import { notFound } from "next/navigation";
import { getBrand } from "@/brand";
import { GuidedSummary } from "@/components/brand/guided-summary";

export const instant = false;

export default async function BrandPage({
  params,
}: {
  params: Promise<{ brand: string }>;
}) {
  const { brand: brandId } = await params;
  const brand = getBrand(brandId);
  if (!brand) notFound();

  return <GuidedSummary brand={brand} />;
}
