import { io } from "next/cache";
import raw from "./data.json";

export type Urgency = "routine" | "soon" | "emergency";
export type ConsultationMode = "in_person" | "video";

export interface Specialty {
  id: string;
  name: string;
  description: string;
  videoEligible: boolean;
  durationMinutes: number;
  preparation: string[];
}

export interface BodyArea {
  id: string;
  name: string;
}

export interface Symptom {
  id: string;
  label: string;
  bodyAreaIds: string[];
  specialtyIds: string[];
  urgency: Urgency;
  emergencyAdvice?: string;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  stepFreeAccess: boolean;
  parking: boolean;
  publicTransport: string | null;
}

export interface Doctor {
  id: string;
  title: string | null;
  firstName: string;
  lastName: string;
  specialtyIds: string[];
  locationId: string;
  languages: string[];
  acceptsNewPatients: boolean;
  offersVideo: boolean;
  yearsOfExperience: number | null;
  fee: number;
  patientAges: { min: number; max: number | null };
  bio?: string | null;
}

export interface Slot {
  id: string;
  doctorId: string;
  start: string;
  durationMinutes: number;
  mode: ConsultationMode;
}

export interface BookingRequest {
  doctorId: string;
  slotId: string;
  patient: {
    firstName: string;
    lastName: string;
    bookedBy?: string;
  };
  reason?: string;
}

export interface Appointment {
  id: string;
  doctor: Doctor;
  location: Location;
  slot: Slot;
  patient: BookingRequest["patient"];
  reason?: string;
  createdAt: string;
}

export type ApiErrorCode = "NETWORK" | "NOT_FOUND" | "SLOT_TAKEN" | "VALIDATION";

export class ApiError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

export const mockConfig = {
  minLatency: 300,
  maxLatency: 1200,
  errorRate: 0.1,
  contestedSlotRatio: 6,
};

interface RawSlot {
  dayOffset: number;
  time: string;
  mode: string;
}

interface RawData {
  meta: { version: number; currency: string; notes: string[] };
  specialties: Specialty[];
  bodyAreas: BodyArea[];
  symptoms: Symptom[];
  locations: Location[];
  doctors: Doctor[];
  availability: { doctorId: string; slots: RawSlot[] }[];
}

const data = raw as unknown as RawData;

const bookedSlotIds = new Set<string>();

function delay<T>(value: () => T): Promise<T> {
  const { minLatency, maxLatency, errorRate } = mockConfig;
  return io().then(() => {
    const ms = minLatency + Math.random() * Math.max(0, maxLatency - minLatency);
    return new Promise<T>((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < errorRate) {
          reject(new ApiError("NETWORK", "The server did not respond. Please try again."));
          return;
        }
        try {
          resolve(value());
        } catch (error) {
          reject(error);
        }
      }, ms);
    });
  });
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function workingDay(offset: number): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
  while (isWeekend(date)) date.setDate(date.getDate() + 1);
  for (let remaining = offset; remaining > 0; remaining--) {
    date.setDate(date.getDate() + 1);
    while (isWeekend(date)) date.setDate(date.getDate() + 1);
  }
  return date;
}

function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

function isContested(slotId: string): boolean {
  return hash(slotId) % mockConfig.contestedSlotRatio === 0;
}

function findDoctor(doctorId: string): Doctor {
  const doctor = data.doctors.find((d) => d.id === doctorId);
  if (!doctor) throw new ApiError("NOT_FOUND", `No doctor with id "${doctorId}".`);
  return doctor;
}

function slotsFor(doctor: Doctor): Slot[] {
  const entry = data.availability.find((a) => a.doctorId === doctor.id);
  if (!entry) return [];
  const now = Date.now();
  const durationMinutes = Math.max(
    ...doctor.specialtyIds.map(
      (id) => data.specialties.find((s) => s.id === id)?.durationMinutes ?? 20,
    ),
  );
  return entry.slots
    .map((s): Slot => {
      const day = workingDay(s.dayOffset);
      const date = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
      return {
        id: `${doctor.id}_${date}_${s.time}`,
        doctorId: doctor.id,
        start: `${date}T${s.time}:00`,
        durationMinutes,
        mode: s.mode === "video" ? "video" : "in_person",
      };
    })
    .filter((slot) => new Date(slot.start).getTime() > now && !bookedSlotIds.has(slot.id))
    .sort((a, b) => a.start.localeCompare(b.start));
}

export function getMeta(): Promise<{ currency: string }> {
  return delay(() => ({ currency: data.meta.currency }));
}

export function getSpecialties(): Promise<Specialty[]> {
  return delay(() => data.specialties);
}

export function getBodyAreas(): Promise<BodyArea[]> {
  return delay(() => data.bodyAreas);
}

export function getSymptoms(bodyAreaId?: string): Promise<Symptom[]> {
  return delay(() =>
    bodyAreaId
      ? data.symptoms.filter((s) => s.bodyAreaIds.includes(bodyAreaId))
      : data.symptoms,
  );
}

export function getLocations(): Promise<Location[]> {
  return delay(() => data.locations);
}

export function getDoctors(filter: { specialtyId?: string } = {}): Promise<Doctor[]> {
  return delay(() => {
    const { specialtyId } = filter;
    return specialtyId
      ? data.doctors.filter((d) => d.specialtyIds.includes(specialtyId))
      : data.doctors;
  });
}

export function getDoctor(doctorId: string): Promise<Doctor> {
  return delay(() => findDoctor(doctorId));
}

export function getAvailability(doctorId: string): Promise<Slot[]> {
  return delay(() => slotsFor(findDoctor(doctorId)));
}

export function bookAppointment(request: BookingRequest): Promise<Appointment> {
  return delay(() => {
    const doctor = findDoctor(request.doctorId);
    const firstName = request.patient?.firstName?.trim();
    const lastName = request.patient?.lastName?.trim();
    if (!firstName || !lastName) {
      throw new ApiError("VALIDATION", "The patient's first and last name are required.");
    }
    const slot = slotsFor(doctor).find((s) => s.id === request.slotId);
    if (!slot || isContested(slot.id)) {
      bookedSlotIds.add(request.slotId);
      throw new ApiError("SLOT_TAKEN", "This time slot has just been taken by someone else.");
    }
    const location = data.locations.find((l) => l.id === doctor.locationId);
    if (!location) throw new ApiError("NOT_FOUND", "This doctor has no known location.");

    bookedSlotIds.add(slot.id);
    return {
      id: `apt_${hash(slot.id + firstName + lastName).toString(36)}`,
      doctor,
      location,
      slot,
      patient: { ...request.patient, firstName, lastName },
      reason: request.reason,
      createdAt: new Date().toISOString(),
    };
  });
}

export function cancelAppointment(slotId: string): Promise<void> {
  return delay(() => {
    bookedSlotIds.delete(slotId);
  });
}