"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { ArrowLeft } from "lucide-react";
import type { BrandConfig } from "@/brand";
import type { Doctor, Location, Slot, Specialty, Symptom } from "@/data/api";
import { loadSlots, reserveSlot } from "@/components/booking/actions";
import {
  ageRangeLabel,
  clinicianName,
  nextOpenSlot,
  placeLabel,
  practiceLabel,
  slotWhen,
  speaksLabel,
} from "@/components/booking/matching";

export interface PatientDraft {
  firstName: string;
  lastName: string;
  bookedBy: string;
  reason: string;
}

const choiceClass =
  "min-h-[var(--brand-control)] w-full min-w-0 rounded-card border px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function ScheduleStep({
  brand,
  specialty,
  symptom,
  bookable,
  closed,
  locations,
  currency,
  age,
  forSomeoneElse,
  doctorId,
  slotId,
  patient,
  note,
  onBack,
  onDoctor,
  onPick,
  onSlot,
  onPatient,
  onBooked,
}: {
  brand: BrandConfig;
  specialty: Specialty;
  symptom: Symptom | null;
  bookable: Doctor[];
  closed: Doctor[];
  locations: Location[];
  currency: string;
  age: number | null;
  forSomeoneElse: boolean;
  doctorId: string | null;
  slotId: string | null;
  patient: PatientDraft;
  note: string | null;
  onBack: () => void;
  onDoctor: (id: string) => void;
  onPick: (id: string, slot: Slot) => void;
  onSlot: (slot: Slot | null) => void;
  onPatient: (patient: PatientDraft) => void;
  onBooked: (receipt: { id: string; slotId: string; start: string; mode: Slot["mode"]; doctorId: string }) => void;
}) {
  const money = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });
  const chosen = bookable.find((doctor) => doctor.id === doctorId) ?? null;
  const inline = brand.layout === "inline-slots";

  return (
    <div className="grid min-w-0 gap-[var(--brand-gap)]">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[var(--brand-control)] items-center gap-2 rounded-full px-1 text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </button>
        <h1 className="mt-3 max-w-xl font-display text-[length:var(--brand-title)] leading-[1.15] text-ink">
          {brand.copy.scheduleTitle}
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          {symptom ? `${symptom.label}. ` : `${specialty.name}. `}
          {brand.copy.scheduleBody}
        </p>
        {note ? (
          <p role="status" className="mt-4 max-w-xl break-words rounded-card border border-line bg-surface px-4 py-3 text-ink">
            {note}
          </p>
        ) : null}
      </div>

      <section className="grid min-w-0 gap-3">
        <h2 className="font-display text-2xl text-ink">{brand.copy.cliniciansHeading}</h2>
        {bookable.length === 0 && closed.length === 0 ? (
          <p role="status" className="text-ink">
            {age == null
              ? `No clinician in ${specialty.name} is available.`
              : `No clinician in ${specialty.name} sees patients aged ${age}.`}
          </p>
        ) : null}
        {bookable.length === 0 && closed.length > 0 ? (
          <p role="status" className="text-ink">
            {age == null
              ? `No clinician in ${specialty.name} is taking new patients.`
              : `No clinician in ${specialty.name} is taking new patients aged ${age}.`}
          </p>
        ) : null}
        <div className="grid min-w-0 gap-2">
          {bookable.map((doctor) =>
            inline || chosen?.id === doctor.id ? (
              <SelectedDoctor
                key={doctor.id}
                doctor={doctor}
                specialty={specialty}
                locations={locations}
                money={money}
                slotId={doctor.id === chosen?.id ? slotId : null}
                patient={patient}
                forSomeoneElse={forSomeoneElse}
                presentation={inline ? "pills" : "calendar"}
                active={!inline || doctor.id === chosen?.id}
                onSlot={onSlot}
                onPick={(slot) => onPick(doctor.id, slot)}
                onPatient={onPatient}
                onBooked={onBooked}
              />
            ) : (
              <DoctorChoice
                key={doctor.id}
                doctor={doctor}
                specialty={specialty}
                locations={locations}
                money={money}
                onChoose={() => onDoctor(doctor.id)}
              />
            ),
          )}
          {closed.map((doctor) => (
            <ClosedDoctor
              key={doctor.id}
              doctor={doctor}
              specialty={specialty}
              locations={locations}
              money={money}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function DoctorChoice({
  doctor,
  specialty,
  locations,
  money,
  onChoose,
}: {
  doctor: Doctor;
  specialty: Specialty;
  locations: Location[];
  money: Intl.NumberFormat;
  onChoose: () => void;
}) {
  return (
    <button type="button" onClick={onChoose} className={`${choiceClass} border-line bg-surface text-ink hover:bg-canvas`}>
      <DoctorFacts doctor={doctor} specialty={specialty} locations={locations} money={money} />
    </button>
  );
}

function ClosedDoctor({
  doctor,
  specialty,
  locations,
  money,
}: {
  doctor: Doctor;
  specialty: Specialty;
  locations: Location[];
  money: Intl.NumberFormat;
}) {
  return (
    <div className="min-w-0 rounded-card border border-line bg-surface p-[var(--brand-card-pad)] text-ink">
      <DoctorFacts doctor={doctor} specialty={specialty} locations={locations} money={money} />
      <p className="mt-2 text-sm text-muted">Not taking new patients</p>
    </div>
  );
}

function DoctorFacts({
  doctor,
  specialty,
  locations,
  money,
}: {
  doctor: Doctor;
  specialty: Specialty;
  locations: Location[];
  money: Intl.NumberFormat;
}) {
  const place = placeLabel(doctor, locations);
  const years = practiceLabel(doctor.yearsOfExperience);
  const speaks = speaksLabel(doctor.languages);
  const bio = typeof doctor.bio === "string" ? doctor.bio.trim() : "";
  const video = doctor.offersVideo && specialty.videoEligible;
  const meta = [place, ageRangeLabel(doctor.patientAges), years].filter((part) => Boolean(part));

  return (
    <span className="block min-w-0">
      <span className="block min-w-0 break-words font-medium leading-snug">{clinicianName(doctor)}</span>
      <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-sm tabular-nums">{money.format(doctor.fee)}</span>
        {video ? (
          <span className="inline-flex rounded-full bg-chip px-2.5 py-1 text-xs font-medium text-on-chip">
            Video
          </span>
        ) : null}
      </span>
      {meta.length > 0 ? (
        <span className="mt-2 block break-words text-sm leading-snug text-muted">{meta.join(" · ")}</span>
      ) : null}
      {speaks ? <span className="mt-1 block break-words text-sm leading-snug text-muted">{speaks}</span> : null}
      {bio ? <span className="mt-2 block break-words text-sm leading-snug text-ink">{bio}</span> : null}
    </span>
  );
}

function SelectedDoctor({
  doctor,
  specialty,
  locations,
  money,
  slotId,
  patient,
  forSomeoneElse,
  presentation,
  active,
  onSlot,
  onPick,
  onPatient,
  onBooked,
}: {
  doctor: Doctor;
  specialty: Specialty;
  locations: Location[];
  money: Intl.NumberFormat;
  slotId: string | null;
  patient: PatientDraft;
  forSomeoneElse: boolean;
  presentation: "calendar" | "pills";
  active: boolean;
  onSlot: (slot: Slot | null) => void;
  onPick: (slot: Slot) => void;
  onPatient: (patient: PatientDraft) => void;
  onBooked: (receipt: { id: string; slotId: string; start: string; mode: Slot["mode"]; doctorId: string }) => void;
}) {
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [moreTimes, setMoreTimes] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const focusSlotId = useRef<string | null>(null);
  const previewLimit = 3;
  const selectedBeyondPreview =
    presentation === "pills" &&
    slots != null &&
    slotId != null &&
    slots.some((slot) => slot.id === slotId) &&
    !slots.slice(0, previewLimit).some((slot) => slot.id === slotId);
  const visible =
    presentation === "calendar" || moreTimes || selectedBeyondPreview
      ? (slots ?? [])
      : (slots ?? []).slice(0, previewLimit);

  useEffect(() => {
    let cancelled = false;
    loadSlots(doctor.id).then((result) => {
      if (cancelled) return;
      if (result.ok) {
        setSlots(result.slots);
        setLoadError(null);
      } else {
        setSlots([]);
        setLoadError(result.message);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [doctor.id, attempt]);

  useEffect(() => {
    const id = focusSlotId.current;
    if (!id) return;
    const node = buttons.current.get(id);
    if (!node) return;
    node.focus();
    focusSlotId.current = null;
  }, [slots, slotId, moreTimes, visible.length]);

  function chooseSlot(slot: Slot) {
    setNotice(null);
    setFormError(null);
    if (presentation === "pills") onPick(slot);
    else onSlot(slot);
  }

  function moveSlot(direction: 1 | -1) {
    if (visible.length === 0) return;
    const index = visible.findIndex((slot) => slot.id === slotId);
    const nextIndex = index === -1 ? (direction === 1 ? 0 : visible.length - 1) : index + direction;
    const next = visible[nextIndex];
    if (!next) return;
    chooseSlot(next);
    buttons.current.get(next.id)?.focus();
  }

  function onSlotKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveSlot(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveSlot(-1);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstName = patient.firstName.trim();
    const lastName = patient.lastName.trim();
    const chosen = slots?.find((slot) => slot.id === slotId) ?? null;
    if (!firstName || !lastName) {
      setFormError("Enter the patient first and last name.");
      return;
    }
    if (!chosen) {
      setFormError("Choose an open time first.");
      return;
    }
    setFormError(null);
    const takenStart = chosen.start;
    const takenId = chosen.id;
    startTransition(async () => {
      const bookedBy = patient.bookedBy.trim();
      const reason = patient.reason.trim();
      const result = await reserveSlot({
        doctorId: doctor.id,
        slotId: takenId,
        patient: {
          firstName,
          lastName,
          ...(bookedBy ? { bookedBy } : {}),
        },
        ...(reason ? { reason } : {}),
      });
      if (result.ok) {
        onBooked({
          id: result.id,
          slotId: result.slotId,
          start: result.start,
          mode: result.mode,
          doctorId: doctor.id,
        });
        return;
      }
      if (result.code === "SLOT_TAKEN") {
        const source = result.refreshed
          ? result.slots
          : (slots ?? []).filter((slot) => slot.id !== takenId);
        setSlots(source);
        const next = nextOpenSlot(source, takenStart);
        if (next) {
          const when = slotWhen(next.start);
          setNotice(`That time was just taken. The next open time is ${when.day} at ${when.time}.`);
          focusSlotId.current = next.id;
          onSlot(next);
        } else {
          setNotice("That time was just taken, and this clinician has no open times left.");
          onSlot(null);
        }
        return;
      }
      setFormError(result.message);
    });
  }

  const groups = groupSlots(visible);
  const showForm = active && slots != null && (slots.length > 0 || notice != null);

  return (
    <article
      className={`min-w-0 rounded-card border bg-surface p-[var(--brand-card-pad)] text-ink ${active ? "border-accent" : "border-line"}`}
    >
      <DoctorFacts doctor={doctor} specialty={specialty} locations={locations} money={money} />
      <div className="mt-4 grid min-w-0 gap-3 border-t border-line pt-4">
        {slots && slots.length > 0 ? (
          presentation === "pills" ? (
            <p className="text-sm font-medium text-ink">
              {visible.length < slots.length ? "Next open" : "Open times"}
            </p>
          ) : (
            <h3 className="font-display text-xl text-ink">Open times</h3>
          )
        ) : null}
        <p className="sr-only">Use the left and right arrow keys to move between times.</p>
        {slots == null && !loadError ? (
          <p role="status" className="text-sm text-muted">
            Checking open times.
          </p>
        ) : null}
        {loadError ? (
          <div role="status" className="grid gap-3">
            <p className="text-sm text-ink">{loadError}</p>
            <button
              type="button"
              onClick={() => {
                setSlots(null);
                setLoadError(null);
                setAttempt((current) => current + 1);
              }}
              className="inline-flex min-h-[var(--brand-control)] w-fit items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Try again
            </button>
          </div>
        ) : null}
        {slots && slots.length === 0 && !loadError ? (
          <p role="status" className="text-sm text-ink">
            {clinicianName(doctor)} has no open times right now.
          </p>
        ) : null}
        {presentation === "pills" && slots && slots.length > 0 ? (
          <div className="grid min-w-0 gap-2">
            <div role="radiogroup" aria-label="Next open times" className="flex min-w-0 flex-wrap gap-2">
              {visible.map((slot) => {
                const when = slotWhen(slot.start);
                const selected = slot.id === slotId;
                return (
                  <button
                    key={slot.id}
                    ref={(node) => {
                      if (node) buttons.current.set(slot.id, node);
                      else buttons.current.delete(slot.id);
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected || (!slotId && slot.id === visible[0]?.id) ? 0 : -1}
                    onClick={() => chooseSlot(slot)}
                    onKeyDown={onSlotKeyDown}
                    className={`inline-flex max-w-full min-h-10 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selected ? "border-accent bg-accent text-on-accent" : "border-line bg-canvas text-ink hover:bg-surface"}`}
                  >
                    <span className="font-medium">
                      {when.day} · {when.time}
                    </span>
                    <span className={selected ? "text-current" : "text-muted"}>
                      {slot.mode === "video" ? "Video" : "In person"}
                    </span>
                  </button>
                );
              })}
            </div>
            {slots.length > previewLimit && !selectedBeyondPreview ? (
              <button
                type="button"
                onClick={() => setMoreTimes((current) => !current)}
                className="w-fit text-sm font-medium text-ink underline decoration-line underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {moreTimes ? "Fewer times" : "More times"}
              </button>
            ) : null}
          </div>
        ) : null}
        {presentation === "calendar" && slots && slots.length > 0 ? (
          <div role="radiogroup" aria-label="Open times" className="grid min-w-0 gap-4">
            {groups.map((group) => (
              <div key={group.day} className="grid min-w-0 gap-2">
                <p className="text-sm font-medium text-ink">{group.day}</p>
                <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3">
                  {group.slots.map((slot) => {
                    const when = slotWhen(slot.start);
                    const selected = slot.id === slotId;
                    return (
                      <button
                        key={slot.id}
                        ref={(node) => {
                          if (node) buttons.current.set(slot.id, node);
                          else buttons.current.delete(slot.id);
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected || (!slotId && slot.id === visible[0]?.id) ? 0 : -1}
                        onClick={() => chooseSlot(slot)}
                        onKeyDown={onSlotKeyDown}
                        className={`min-h-[var(--brand-control)] min-w-0 rounded-card border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${selected ? "border-accent bg-accent text-on-accent" : "border-line bg-canvas text-ink hover:bg-surface"}`}
                      >
                        <span className="block font-medium">{when.time}</span>
                        <span className={`mt-1 block text-sm ${selected ? "text-current" : "text-muted"}`}>
                          {slot.mode === "video" ? "Video" : "In person"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : null}
        {notice ? (
          <p role="status" className="break-words text-sm text-ink">
            {notice}
          </p>
        ) : null}
        {showForm ? (
          <form onSubmit={onSubmit} className="grid min-w-0 gap-3">
            <div className="grid min-w-0 gap-3 sm:grid-cols-2">
              <Field
                label="First name"
                value={patient.firstName}
                autoComplete="given-name"
                onChange={(firstName) => onPatient({ ...patient, firstName })}
              />
              <Field
                label="Last name"
                value={patient.lastName}
                autoComplete="family-name"
                onChange={(lastName) => onPatient({ ...patient, lastName })}
              />
            </div>
            {forSomeoneElse ? (
              <Field
                label="Your name"
                hint="Optional"
                value={patient.bookedBy}
                autoComplete="name"
                onChange={(bookedBy) => onPatient({ ...patient, bookedBy })}
              />
            ) : null}
            <Field
              label="Reason for the visit"
              hint="Optional"
              value={patient.reason}
              onChange={(reason) => onPatient({ ...patient, reason })}
            />
            {formError ? (
              <p role="alert" className="text-sm text-alert">
                {formError}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={pending || !slotId}
              className="inline-flex min-h-[var(--brand-control)] w-fit items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "Booking this time…" : "Book this time"}
            </button>
          </form>
        ) : null}
      </div>
    </article>
  );
}

function Field({
  label,
  hint,
  value,
  autoComplete,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  autoComplete?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="text-sm font-medium text-ink">
        {label} {hint ? <span className="font-normal text-muted">{hint}</span> : null}
      </span>
      <input
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full min-w-0 rounded-card border border-line bg-canvas px-3 py-2 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
    </label>
  );
}

function groupSlots(slots: Slot[]): { day: string; slots: Slot[] }[] {
  const groups: { day: string; slots: Slot[] }[] = [];
  for (const slot of slots) {
    const day = slotWhen(slot.start).day;
    const current = groups[groups.length - 1];
    if (!current || current.day !== day) groups.push({ day, slots: [slot] });
    else current.slots.push(slot);
  }
  return groups;
}
