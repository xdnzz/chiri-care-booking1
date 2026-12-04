import {
  ApiError,
  getBodyAreas,
  getDoctors,
  getLocations,
  getMeta,
  getSpecialties,
  getSymptoms,
} from "@/data/api";
import type { BrandConfig, BrandLayout } from "@/brand";
import { bookingFrame } from "@/components/booking/frame";
import { TriageStep, type TriageCatalog } from "@/components/booking/triage-step";

async function load<T>(read: () => Promise<T>): Promise<T> {
  let caught: unknown;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      return await read();
    } catch (error) {
      caught = error;
      if (!(error instanceof ApiError) || error.code !== "NETWORK") throw error;
    }
  }
  throw caught;
}

async function loadCatalog(): Promise<TriageCatalog | { message: string }> {
  try {
    const [bodyAreas, symptoms, specialties, doctors, locations, meta] = await Promise.all([
      load(() => getBodyAreas()),
      load(() => getSymptoms()),
      load(() => getSpecialties()),
      load(() => getDoctors()),
      load(() => getLocations()),
      load(() => getMeta()),
    ]);
    return { bodyAreas, symptoms, specialties, doctors, locations, currency: meta.currency };
  } catch (error) {
    const message =
      error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
    return { message };
  }
}

export function TriageFallback({ layout }: { layout: BrandLayout }) {
  return (
    <div className={bookingFrame(layout)}>
      <p className="sr-only" role="status">
        Loading the booking form.
      </p>
      <div aria-hidden="true" className="h-64 animate-pulse rounded-card border border-line bg-surface" />
      {layout === "guided-summary" ? (
        <div aria-hidden="true" className="h-64 animate-pulse rounded-card border border-line bg-surface" />
      ) : null}
    </div>
  );
}

export async function TriagePanel({ brand }: { brand: BrandConfig }) {
  const catalog = await loadCatalog();
  if ("message" in catalog) {
    return (
      <p role="alert" className={`${bookingFrame(brand.layout)} text-ink`}>
        {catalog.message}
      </p>
    );
  }
  return <TriageStep brand={brand} catalog={catalog} />;
}
