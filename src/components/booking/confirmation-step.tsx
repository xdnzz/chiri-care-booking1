"use client";

import { useState, type Ref } from "react";
import type { BrandConfig } from "@/brand";
import type { Doctor, Location, Slot, Specialty } from "@/data/api";
import { releaseSlot } from "@/components/booking/actions";
import { clinicianName, slotWhen } from "@/components/booking/matching";
import type { PatientDraft } from "@/components/booking/schedule-step";

export interface VisitReceipt {
  id: string;
  slotId: string;
  start: string;
  mode: Slot["mode"];
  doctorId: string;
}

export function ConfirmationStep({
  headingRef,
  brand,
  specialty,
  doctor,
  location,
  patient,
  receipt,
  cancelled,
  onRescheduled,
  onCancelled,
  onBookAgain,
}: {
  headingRef: Ref<HTMLHeadingElement>;
  brand: BrandConfig;
  specialty: Specialty;
  doctor: Doctor;
  location: Location | null;
  patient: PatientDraft;
  receipt: VisitReceipt;
  cancelled: boolean;
  onRescheduled: () => void;
  onCancelled: () => void;
  onBookAgain: () => void;
}) {
  const [checked, setChecked] = useState<string[]>([]);
  const [pending, setPending] = useState<"reschedule" | "cancel" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const when = slotWhen(receipt.start);
  const names = [patient.firstName.trim(), patient.lastName.trim()].filter((part) => Boolean(part));
  const ready = specialty.preparation.filter((item) => checked.includes(item)).length;

  async function release(action: "reschedule" | "cancel") {
    setPending(action);
    setError(null);
    const result = await releaseSlot(receipt.slotId);
    setPending(null);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    if (action === "cancel") onCancelled();
    else onRescheduled();
  }

  if (cancelled) {
    return (
      <section className="grid min-w-0 gap-[var(--brand-gap)]">
        <div className="min-w-0 rounded-card border border-line bg-surface p-[var(--brand-card-pad)] shadow-[var(--brand-shadow)]">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-[length:var(--brand-title)] leading-[1.15] text-ink outline-none"
          >
            This visit is cancelled
          </h1>
          <p className="mt-3 break-words text-ink">
            {when.day} at {when.time} with {clinicianName(doctor)} is open again.
          </p>
          <p className="mt-2 break-words text-sm text-muted">Reference {receipt.id}</p>
          <button
            type="button"
            onClick={onBookAgain}
            className="mt-5 inline-flex min-h-[var(--brand-control)] items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-ring"
          >
            Book again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="grid min-w-0 gap-[var(--brand-gap)]">
      <div className="min-w-0 rounded-card border border-line bg-surface p-[var(--brand-card-pad)] shadow-[var(--brand-shadow)]">
        <p className="text-sm font-medium text-muted">Reference {receipt.id}</p>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-2 font-display text-[length:var(--brand-title)] leading-[1.15] text-ink outline-none"
        >
          {brand.copy.bookedTitle}
        </h1>
        <p className="mt-3 text-muted">{brand.copy.bookedBody}</p>
        <p className="mt-3 break-words text-ink">
          {when.day} at {when.time}
          {receipt.mode === "video" ? ", by video" : ", in person"} with {clinicianName(doctor)}
          {names.length > 0 ? ` for ${names.join(" ")}` : ""}.
        </p>
        {patient.reason.trim() ? (
          <p className="mt-2 break-words text-sm text-muted">{patient.reason.trim()}</p>
        ) : null}
      </div>

      <section
        aria-labelledby="prep-heading"
        className="min-w-0 rounded-card border border-line bg-surface p-[var(--brand-card-pad)]"
      >
        <h2 id="prep-heading" className="font-display text-2xl text-ink">
          {brand.copy.prepHeading}
        </h2>
        {specialty.preparation.length === 0 ? (
          <p className="mt-3 text-ink" role="status">
            Nothing to prepare for this visit.
          </p>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted" aria-live="polite">
              {ready} of {specialty.preparation.length} ready
            </p>
            <div className="mt-3 grid gap-2">
              {specialty.preparation.map((item) => {
                const on = checked.includes(item);
                return (
                  <label
                    key={item}
                    className="flex min-h-[var(--brand-control)] min-w-0 items-start gap-3 rounded-card border border-line bg-canvas px-4 py-3"
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() =>
                        setChecked((current) =>
                          current.includes(item) ? current.filter((entry) => entry !== item) : [...current, item],
                        )
                      }
                      className="mt-1 size-5 shrink-0 accent-accent focus-ring"
                    />
                    <span className={`min-w-0 break-words ${on ? "text-muted line-through" : "text-ink"}`}>{item}</span>
                  </label>
                );
              })}
            </div>
          </>
        )}
      </section>

      <ClinicAccess heading={brand.copy.accessHeading} location={location} video={receipt.mode === "video"} />

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={pending != null}
          onClick={() => void release("reschedule")}
          className="inline-flex min-h-[var(--brand-control)] items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending === "reschedule" ? "Releasing this time…" : "Reschedule"}
        </button>
        <button
          type="button"
          disabled={pending != null}
          onClick={() => void release("cancel")}
          className="inline-flex min-h-[var(--brand-control)] items-center rounded-full border border-line bg-surface px-5 font-medium text-ink focus-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending === "cancel" ? "Releasing this time…" : "Cancel this visit"}
        </button>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}

function ClinicAccess({
  heading,
  location,
  video,
}: {
  heading: string;
  location: Location | null;
  video: boolean;
}) {
  if (!location) {
    return <p className="text-ink">This clinician has no clinic details on file.</p>;
  }
  const facts = [
    { text: location.stepFreeAccess ? "Step-free access" : "No step-free access", on: location.stepFreeAccess },
    { text: location.parking ? "Parking on site" : "No parking on site", on: location.parking },
    {
      text: location.publicTransport ?? "No public transport details",
      on: location.publicTransport != null,
    },
  ];
  return (
    <section className="min-w-0 rounded-card border border-line bg-surface p-[var(--brand-card-pad)]">
      <h2 className="font-display text-2xl text-ink">{heading}</h2>
      {video ? (
        <p className="mt-2 text-sm text-muted">
          This visit is by video. The notes below describe the clinic where this clinician is based.
        </p>
      ) : (
        <p className="mt-2 break-words text-ink">
          {location.address}, {location.city}
        </p>
      )}
      <ul className="mt-3 grid gap-2">
        {facts.map((fact) => (
          <li key={fact.text} className={`break-words text-sm ${fact.on ? "text-ink" : "text-muted"}`}>
            {fact.text}
          </li>
        ))}
      </ul>
      {video ? (
        <p className="mt-3 break-words text-sm text-muted">
          {location.name}, {location.address}, {location.city}
        </p>
      ) : (
        <p className="mt-3 text-sm text-muted">{location.name}</p>
      )}
    </section>
  );
}
