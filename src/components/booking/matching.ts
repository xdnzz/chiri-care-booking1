import type { Doctor, Location, Specialty } from "@/data/api";

export function clinicianName(doctor: Doctor): string {
  return [doctor.title, doctor.firstName, doctor.lastName].filter((part) => Boolean(part)).join(" ");
}

export function ageRangeLabel(ages: Doctor["patientAges"]): string {
  if (ages.max == null) return `Ages ${ages.min} and up`;
  return `Ages ${ages.min}–${ages.max}`;
}

export function readAge(value: string): { age: number | null; error: string | null } {
  const trimmed = value.trim();
  if (!trimmed) return { age: null, error: null };
  if (!/^\d{1,3}$/.test(trimmed)) {
    return {
      age: null,
      error: "Enter a whole age in years, from 0 to 120, or leave it blank.",
    };
  }
  const age = Number(trimmed);
  if (age > 120) {
    return {
      age: null,
      error: "Enter a whole age in years, from 0 to 120, or leave it blank.",
    };
  }
  return { age, error: null };
}

export function seesAge(doctor: Doctor, age: number): boolean {
  if (age < doctor.patientAges.min) return false;
  if (doctor.patientAges.max != null && age > doctor.patientAges.max) return false;
  return true;
}

export function staffedIds(specialtyIds: string[], doctors: Doctor[]): string[] {
  return specialtyIds.filter((id) =>
    doctors.some((doctor) => doctor.specialtyIds.includes(id)),
  );
}

export function specialtyName(id: string, specialties: Specialty[]): string {
  return specialties.find((specialty) => specialty.id === id)?.name ?? "This department";
}

export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function placeLabel(doctor: Doctor, locations: Location[]): string | null {
  const location = locations.find((item) => item.id === doctor.locationId);
  if (!location) return null;
  return `${location.name}, ${location.city}`;
}

export function practiceLabel(years: number | null): string | null {
  if (years == null) return null;
  return years === 1 ? "1 year in practice" : `${years} years in practice`;
}

export function speaksLabel(languages: string[]): string | null {
  if (languages.length === 0) return null;
  return `Speaks ${joinNames(languages)}`;
}

export function slotWhen(start: string): { day: string; time: string } {
  const date = new Date(start);
  return {
    day: new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }).format(date),
    time: new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date),
  };
}

export function nextOpenSlot<T extends { start: string }>(slots: T[], takenStart: string): T | null {
  return slots.find((slot) => slot.start > takenStart) ?? slots[0] ?? null;
}
