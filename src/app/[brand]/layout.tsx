import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brands, getBrand } from "@/brand";
import { brandTypefaceClass } from "@/brand/fonts";
import { BrandHeader } from "@/components/brand/brand-header";

export const instant = false;

export function generateStaticParams() {
  return brands.map((brand) => ({ brand: brand.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brand: string }>;
}): Promise<Metadata> {
  const { brand: brandId } = await params;
  const brand = getBrand(brandId);
  if (!brand) {
    return {
      title: { absolute: "Clinic not found · Book a visit" },
      description: "Choose a clinic to book a visit.",
    };
  }
  const title = `${brand.name} · Book a visit`;
  const description = brand.who;
  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      siteName: brand.name,
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function BrandLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ brand: string }>;
}) {
  const { brand: brandId } = await params;
  const brand = getBrand(brandId);
  if (!brand) notFound();

  return (
    <div
      data-brand={brand.id}
      className={`${brandTypefaceClass(brand.typeface)} min-h-dvh bg-canvas font-sans text-ink`}
    >
      <BrandHeader brand={brand} />
      <main>{children}</main>
    </div>
  );
}
