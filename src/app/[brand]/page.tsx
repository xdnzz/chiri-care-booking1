import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getBrand } from "@/brand";
import { TriageFallback, TriagePanel } from "@/components/booking/triage-panel";

export const instant = false;

export default async function BrandPage({
  params,
}: {
  params: Promise<{ brand: string }>;
}) {
  const { brand: brandId } = await params;
  const brand = getBrand(brandId);
  if (!brand) notFound();

  return (
    <Suspense fallback={<TriageFallback layout={brand.layout} />}>
      <TriagePanel brand={brand} />
    </Suspense>
  );
}
