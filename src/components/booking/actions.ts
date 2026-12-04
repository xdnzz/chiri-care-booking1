"use server";

import { ApiError, bookAppointment, cancelAppointment, getAvailability } from "@/data/api";
import type { BookingRequest, Slot } from "@/data/api";

async function readWithRetry<T>(read: () => Promise<T>): Promise<T> {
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

export async function loadSlots(
  doctorId: string,
): Promise<{ ok: true; slots: Slot[] } | { ok: false; message: string }> {
  try {
    const slots = await readWithRetry(() => getAvailability(doctorId));
    return { ok: true, slots };
  } catch (error) {
    const message =
      error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
    return { ok: false, message };
  }
}

export async function reserveSlot(request: BookingRequest): Promise<
  | { ok: true; id: string; slotId: string; start: string; mode: Slot["mode"] }
  | {
      ok: false;
      code: "SLOT_TAKEN" | "VALIDATION" | "NETWORK" | "NOT_FOUND" | "UNKNOWN";
      message: string;
      slots: Slot[];
      refreshed: boolean;
    }
> {
  try {
    const appointment = await bookAppointment(request);
    return {
      ok: true,
      id: appointment.id,
      slotId: appointment.slot.id,
      start: appointment.slot.start,
      mode: appointment.slot.mode,
    };
  } catch (error) {
    if (error instanceof ApiError && error.code === "SLOT_TAKEN") {
      try {
        const slots = await readWithRetry(() => getAvailability(request.doctorId));
        return { ok: false, code: "SLOT_TAKEN", message: error.message, slots, refreshed: true };
      } catch {
        return { ok: false, code: "SLOT_TAKEN", message: error.message, slots: [], refreshed: false };
      }
    }
    if (error instanceof ApiError) {
      const code =
        error.code === "VALIDATION" || error.code === "NETWORK" || error.code === "NOT_FOUND"
          ? error.code
          : "UNKNOWN";
      return { ok: false, code, message: error.message, slots: [], refreshed: false };
    }
    return {
      ok: false,
      code: "UNKNOWN",
      message: "Something went wrong. Please try again.",
      slots: [],
      refreshed: false,
    };
  }
}

export async function releaseSlot(
  slotId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    await readWithRetry(() => cancelAppointment(slotId));
    return { ok: true };
  } catch (error) {
    const message =
      error instanceof ApiError ? error.message : "Something went wrong. Please try again.";
    return { ok: false, message };
  }
}
