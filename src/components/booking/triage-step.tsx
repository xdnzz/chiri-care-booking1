"use client";

import { useState } from "react";
import { Phone } from "lucide-react";
import type { BrandConfig } from "@/brand";
import type { BodyArea, Doctor, Location, Slot, Specialty, Symptom } from "@/data/api";
import {
  ageRangeLabel,
  clinicianName,
  joinNames,
  placeLabel,
  readAge,
  seesAge,
  slotWhen,
  specialtyName,
  staffedIds,
} from "@/components/booking/matching";
import { ScheduleStep, type PatientDraft } from "@/components/booking/schedule-step";

export interface TriageCatalog {
  bodyAreas: BodyArea[];
  symptoms: Symptom[];
  specialties: Specialty[];
  doctors: Doctor[];
  locations: Location[];
  currency: string;
}

type Path = "symptom" | "specialty";

const choiceClass =
  "min-h-[var(--brand-control)] w-full min-w-0 rounded-card border px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed";

export function TriageStep({ brand, catalog }: { brand: BrandConfig; catalog: TriageCatalog }) {
  const [path, setPath] = useState<Path>("symptom");
  const [areaId, setAreaId] = useState<string | null>(null);
  const [symptomId, setSymptomId] = useState<string | null>(null);
  const [specialtyId, setSpecialtyId] = useState<string | null>(null);
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [forSomeoneElse, setForSomeoneElse] = useState(false);
  const [ageValue, setAgeValue] = useState("");
  const [stage, setStage] = useState<"triage" | "schedule" | "booked">("triage");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [patient, setPatient] = useState<PatientDraft>({
    firstName: "",
    lastName: "",
    bookedBy: "",
    reason: "",
  });
  const [receipt, setReceipt] = useState<{
    id: string;
    start: string;
    mode: Slot["mode"];
    doctorId: string;
  } | null>(null);

  const ageState = forSomeoneElse ? readAge(ageValue) : { age: null, error: null };
  const area = catalog.bodyAreas.find((item) => item.id === areaId) ?? null;
  const symptom =
    path === "symptom" ? (catalog.symptoms.find((item) => item.id === symptomId) ?? null) : null;
  const areaSymptoms = area
    ? catalog.symptoms.filter((item) => item.bodyAreaIds.includes(area.id))
    : [];
  const specialty = catalog.specialties.find((item) => item.id === specialtyId) ?? null;
  const money = new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: catalog.currency,
    maximumFractionDigits: 0,
  });

  function clearSchedule() {
    setDoctorId(null);
    setSlot(null);
    setReceipt(null);
    setStage("triage");
  }

  function choosePath(next: Path) {
    setPath(next);
    setAreaId(null);
    setSymptomId(null);
    setSpecialtyId(null);
    clearSchedule();
  }

  function chooseArea(id: string) {
    setAreaId(id);
    setSymptomId(null);
    setSpecialtyId(null);
    clearSchedule();
  }

  function chooseSymptom(next: Symptom) {
    setSymptomId(next.id);
    const open = staffedIds(next.specialtyIds, catalog.doctors);
    setSpecialtyId(next.urgency === "emergency" || open.length !== 1 ? null : open[0]);
    clearSchedule();
  }

  function chooseSpecialty(id: string) {
    setSpecialtyId(id);
    clearSchedule();
  }

  function toggleSomeoneElse() {
    setForSomeoneElse((current) => !current);
    setAgeValue("");
    clearSchedule();
  }

  const matchedAge = ageState.age;
  const listedDoctors = specialty
    ? catalog.doctors.filter((doctor) => doctor.specialtyIds.includes(specialty.id))
    : [];
  const ageMatched =
    matchedAge == null
      ? listedDoctors
      : listedDoctors.filter((doctor) => seesAge(doctor, matchedAge));
  const bookable = ageMatched.filter((doctor) => doctor.acceptsNewPatients);
  const closed = ageMatched.filter((doctor) => !doctor.acceptsNewPatients);
  const chosen = bookable.find((doctor) => doctor.id === doctorId) ?? null;
  const canSchedule =
    specialty != null &&
    symptom?.urgency !== "emergency" &&
    staffedIds([specialty.id], catalog.doctors).length > 0;
  const summaryDoctor =
    (receipt ? catalog.doctors.find((doctor) => doctor.id === receipt.doctorId) : null) ?? chosen;
  const timeLabel = receipt
    ? visitTime(receipt.start, receipt.mode)
    : slot
      ? visitTime(slot.start, slot.mode)
      : "Not chosen yet";
  const activeStage =
    stage === "booked" && receipt
      ? "booked"
      : stage === "schedule" && canSchedule && ageState.error == null
        ? "schedule"
        : "triage";

  function openSchedule() {
    if (!canSchedule || ageState.error) return;
    setPatient((current) =>
      current.reason.trim() || !symptom ? current : { ...current, reason: symptom.label },
    );
    setReceipt(null);
    setStage("schedule");
  }

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-6xl gap-[var(--brand-gap)] px-5 py-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div className="grid min-w-0 gap-[var(--brand-gap)]">
        {activeStage === "schedule" && specialty ? (
          <ScheduleStep
            specialty={specialty}
            symptom={symptom}
            bookable={bookable}
            closed={closed}
            locations={catalog.locations}
            currency={catalog.currency}
            age={matchedAge}
            forSomeoneElse={forSomeoneElse}
            doctorId={chosen?.id ?? null}
            slotId={slot?.id ?? null}
            patient={patient}
            onBack={() => setStage("triage")}
            onDoctor={(id) => {
              setDoctorId(id);
              setSlot(null);
            }}
            onSlot={setSlot}
            onPatient={setPatient}
            onBooked={(next) => {
              setReceipt(next);
              setSlot(null);
              setStage("booked");
            }}
          />
        ) : activeStage === "booked" && receipt && summaryDoctor ? (
          <BookingReceipt
            doctor={summaryDoctor}
            locations={catalog.locations}
            receipt={receipt}
            onAnother={() => {
              setReceipt(null);
              setSlot(null);
              setStage("schedule");
            }}
          />
        ) : (
        <>
        <section>
          <h1 className="max-w-xl font-display text-[length:var(--brand-title)] leading-[1.15] text-ink">
            What do you need help with?
          </h1>
          <p className="mt-3 max-w-xl text-muted">{brand.who}</p>
        </section>

        <div
          role="radiogroup"
          aria-label="How do you want to start?"
          className="grid gap-2 sm:grid-cols-2"
        >
          <PathOption
            checked={path === "symptom"}
            title="Where it hurts"
            detail="Pick a body area, then the symptom."
            onSelect={() => choosePath("symptom")}
          />
          <PathOption
            checked={path === "specialty"}
            title="Choose a specialty"
            detail="Skip ahead if you already know the department."
            onSelect={() => choosePath("specialty")}
          />
        </div>

        <SomeoneElse
          on={forSomeoneElse}
          ageValue={ageValue}
          error={ageState.error}
          onToggle={toggleSomeoneElse}
            onAgeChange={(value) => {
            setAgeValue(value);
            setDoctorId(null);
            setSlot(null);
          }}
        />

        {path === "symptom" ? (
          <SymptomPath
            catalog={catalog}
            area={area}
            symptoms={areaSymptoms}
            symptom={symptom}
            specialty={specialty}
            onArea={chooseArea}
            onSymptom={chooseSymptom}
            onSpecialty={chooseSpecialty}
            onBrowseSpecialties={() => choosePath("specialty")}
          />
        ) : (
          <SpecialtyPath
            catalog={catalog}
            specialty={specialty}
            onSpecialty={chooseSpecialty}
          />
        )}

        {specialty && symptom?.urgency !== "emergency" && staffedIds([specialty.id], catalog.doctors).length > 0 ? (
          <DoctorList
            specialty={specialty}
            bookable={bookable}
            closed={closed}
            chosenId={chosen?.id ?? null}
            age={matchedAge}
            locations={catalog.locations}
            money={money}
            onChoose={(id) => {
              setDoctorId(id);
              setSlot(null);
            }}
          />
        ) : null}
        {canSchedule ? (
          <button
            type="button"
            disabled={ageState.error != null}
            onClick={openSchedule}
            className="inline-flex min-h-[var(--brand-control)] w-fit items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            {chosen ? "Choose a time" : "See clinicians and times"}
          </button>
        ) : null}
        </>
        )}
      </div>

      <VisitSummary
        brand={brand}
        symptom={symptom}
        specialty={specialty}
        doctor={summaryDoctor}
        locations={catalog.locations}
        forSomeoneElse={forSomeoneElse}
        age={matchedAge}
        patient={patient}
        timeLabel={timeLabel}
      />
    </div>
  );
}

function PathOption({
  checked,
  title,
  detail,
  onSelect,
}: {
  checked: boolean;
  title: string;
  detail: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={`${choiceClass} ${checked ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:bg-canvas"}`}
    >
      <span className="block font-medium">{title}</span>
      <span className={`mt-1 block text-sm ${checked ? "text-current" : "text-muted"}`}>{detail}</span>
    </button>
  );
}

function SomeoneElse({
  on,
  ageValue,
  error,
  onToggle,
  onAgeChange,
}: {
  on: boolean;
  ageValue: string;
  error: string | null;
  onToggle: () => void;
  onAgeChange: (value: string) => void;
}) {
  return (
    <section className="rounded-card border border-line bg-surface p-[var(--brand-card-pad)]">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={onToggle}
        className="flex min-h-[var(--brand-control)] w-full items-center justify-between gap-4 text-left"
      >
        <span>
          <span className="block font-medium text-ink">Booking for someone else</span>
          <span className="mt-1 block text-sm text-muted">
            Add their age if you know it. Only clinicians who see that age will be shown.
          </span>
        </span>
        <span
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full ${on ? "bg-accent" : "bg-line"}`}
        >
          <span
            className={`inline-block size-5 rounded-full bg-surface ${on ? "translate-x-6" : "translate-x-1"}`}
          />
        </span>
      </button>
      {on ? (
        <label className="mt-4 block">
          <span className="text-sm font-medium text-ink">
            Patient age <span className="font-normal text-muted">Optional</span>
          </span>
          <input
            value={ageValue}
            onChange={(event) => onAgeChange(event.target.value)}
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "patient-age-error" : undefined}
            className="mt-2 w-full max-w-40 rounded-card border border-line bg-canvas px-3 py-2 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
          {error ? (
            <span id="patient-age-error" className="mt-2 block text-sm text-alert">
              {error}
            </span>
          ) : null}
        </label>
      ) : null}
    </section>
  );
}

function SymptomPath({
  catalog,
  area,
  symptoms,
  symptom,
  specialty,
  onArea,
  onSymptom,
  onSpecialty,
  onBrowseSpecialties,
}: {
  catalog: TriageCatalog;
  area: BodyArea | null;
  symptoms: Symptom[];
  symptom: Symptom | null;
  specialty: Specialty | null;
  onArea: (id: string) => void;
  onSymptom: (symptom: Symptom) => void;
  onSpecialty: (id: string) => void;
  onBrowseSpecialties: () => void;
}) {
  const openIds = symptom ? staffedIds(symptom.specialtyIds, catalog.doctors) : [];
  const closedIds = symptom
    ? symptom.specialtyIds.filter((id) => !openIds.includes(id))
    : [];

  return (
    <section className="grid gap-3">
      <h2 className="font-display text-2xl text-ink">Body area</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {catalog.bodyAreas.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={area?.id === item.id}
            onClick={() => onArea(item.id)}
            className={`${choiceClass} ${area?.id === item.id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:bg-canvas"}`}
          >
            {item.name}
          </button>
        ))}
      </div>
      {area ? (
        <>
          <h2 className="font-display text-2xl text-ink">Symptom</h2>
          {symptoms.length === 0 ? (
            <p className="text-muted">Nothing is listed for {area.name}.</p>
          ) : (
            <div className="grid gap-2">
              {symptoms.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={symptom?.id === item.id}
                  onClick={() => onSymptom(item)}
                  className={`${choiceClass} ${
                    symptom?.id === item.id
                      ? item.urgency === "emergency"
                        ? "border-alert bg-alert text-on-alert"
                        : "border-accent bg-accent text-on-accent"
                      : "border-line bg-surface text-ink hover:bg-canvas"
                  }`}
                >
                  <span className="block font-medium">{item.label}</span>
                  {item.urgency === "emergency" ? (
                    <span className="mt-1 block text-sm text-current">Emergency</span>
                  ) : null}
                  {item.urgency === "soon" ? (
                    <span
                      className={`mt-1 block text-sm ${symptom?.id === item.id ? "text-current" : "text-muted"}`}
                    >
                      Within a few days
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-muted">Choose the part of the body that hurts.</p>
      )}
      {symptom?.urgency === "emergency" ? <EmergencyAlert advice={symptom.emergencyAdvice} /> : null}
      {symptom && symptom.urgency !== "emergency" && symptom.specialtyIds.length === 0 ? (
        <DeadEnd
          title="We can't book this here"
          body={`No department at this clinic covers “${symptom.label}”, so it can't be booked.`}
          action="Choose a specialty instead"
          onAction={onBrowseSpecialties}
        />
      ) : null}
      {symptom && symptom.urgency !== "emergency" && symptom.specialtyIds.length > 0 && openIds.length === 0 ? (
        <DeadEnd
          title="No clinician in this department"
          body={`${joinNames(closedIds.map((id) => specialtyName(id, catalog.specialties)))} ${closedIds.length === 1 ? "has" : "have"} no clinician at this clinic, so this can't be booked.`}
          action="Choose another specialty"
          onAction={onBrowseSpecialties}
        />
      ) : null}
      {symptom && symptom.urgency !== "emergency" && openIds.length > 1 ? (
        <div className="grid gap-2">
          <h2 className="font-display text-2xl text-ink">Department</h2>
          {openIds.map((id) => {
            const item = catalog.specialties.find((entry) => entry.id === id);
            if (!item) return null;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={specialty?.id === item.id}
                onClick={() => onSpecialty(item.id)}
                className={`${choiceClass} ${specialty?.id === item.id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:bg-canvas"}`}
              >
                <span className="block font-medium">{item.name}</span>
                <span className={`mt-1 block text-sm ${specialty?.id === item.id ? "text-current" : "text-muted"}`}>
                  {item.description}
                </span>
              </button>
            );
          })}
          {closedIds.length > 0 ? (
            <p className="text-sm text-muted">
              {joinNames(closedIds.map((id) => specialtyName(id, catalog.specialties)))}{" "}
              {closedIds.length === 1 ? "has" : "have"} no clinician here.
            </p>
          ) : null}
        </div>
      ) : null}
      {symptom && symptom.urgency !== "emergency" && openIds.length === 1 && specialty ? (
        <div>
          <p className="text-ink">
            Department: <span className="font-medium">{specialty.name}</span>
          </p>
          {closedIds.length > 0 ? (
            <p className="mt-2 text-sm text-muted">
              {joinNames(closedIds.map((id) => specialtyName(id, catalog.specialties)))}{" "}
              {closedIds.length === 1 ? "has" : "have"} no clinician here.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function SpecialtyPath({
  catalog,
  specialty,
  onSpecialty,
}: {
  catalog: TriageCatalog;
  specialty: Specialty | null;
  onSpecialty: (id: string) => void;
}) {
  return (
    <section className="grid gap-3">
      <h2 className="font-display text-2xl text-ink">Specialty</h2>
      <div className="grid gap-2">
        {catalog.specialties.map((item) => {
          const open = staffedIds([item.id], catalog.doctors).length > 0;
          const selected = specialty?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={!open}
              aria-pressed={open ? selected : undefined}
              onClick={() => onSpecialty(item.id)}
              className={`${choiceClass} ${
                selected
                  ? "border-accent bg-accent text-on-accent"
                  : "border-line bg-surface text-ink hover:bg-canvas disabled:text-ink disabled:opacity-100 disabled:hover:bg-surface"
              }`}
            >
              <span className="block font-medium">{item.name}</span>
              <span className={`mt-1 block text-sm ${selected ? "text-current" : "text-muted"}`}>
                {open ? item.description : "No clinician in this department"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function EmergencyAlert({ advice }: { advice: string | undefined }) {
  return (
    <div role="alert" className="rounded-card border border-alert bg-alert-bg p-[var(--brand-card-pad)]">
      <h2 className="font-display text-2xl text-alert">Call 112 now</h2>
      <p className="mt-2 text-ink">
        {advice ??
          "This can be a medical emergency. Do not book an appointment: call emergency services (112) now."}
      </p>
      <a
        href="tel:112"
        className="mt-4 inline-flex min-h-[var(--brand-control)] items-center gap-2 rounded-full bg-alert px-5 font-medium text-on-alert focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-alert"
      >
        <Phone className="size-4" aria-hidden="true" />
        Call 112
      </a>
    </div>
  );
}

function DeadEnd({
  title,
  body,
  action,
  onAction,
}: {
  title: string;
  body: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <div role="status" className="rounded-card border border-line bg-surface p-[var(--brand-card-pad)]">
      <h2 className="font-display text-2xl text-ink">{title}</h2>
      <p className="mt-2 text-muted">{body}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-4 inline-flex min-h-[var(--brand-control)] items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {action}
      </button>
    </div>
  );
}

function DoctorList({
  specialty,
  bookable,
  closed,
  chosenId,
  age,
  locations,
  money,
  onChoose,
}: {
  specialty: Specialty;
  bookable: Doctor[];
  closed: Doctor[];
  chosenId: string | null;
  age: number | null;
  locations: Location[];
  money: Intl.NumberFormat;
  onChoose: (id: string) => void;
}) {
  return (
    <section className="grid gap-3">
      <h2 className="font-display text-2xl text-ink">Clinicians</h2>
      {specialty.videoEligible ? (
        <p className="text-sm text-muted">A video visit is possible with clinicians marked Video.</p>
      ) : (
        <p className="text-sm text-muted">{specialty.name} visits are in person.</p>
      )}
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
        {bookable.map((doctor) => (
          <DoctorCard
            key={doctor.id}
            doctor={doctor}
            specialty={specialty}
            locations={locations}
            money={money}
            pressed={chosenId === doctor.id}
            onChoose={() => onChoose(doctor.id)}
          />
        ))}
        {closed.map((doctor) => (
          <DoctorCard
            key={doctor.id}
            doctor={doctor}
            specialty={specialty}
            locations={locations}
            money={money}
            unavailable
          />
        ))}
      </div>
    </section>
  );
}

function DoctorCard({
  doctor,
  specialty,
  locations,
  money,
  pressed = false,
  unavailable = false,
  onChoose,
}: {
  doctor: Doctor;
  specialty: Specialty;
  locations: Location[];
  money: Intl.NumberFormat;
  pressed?: boolean;
  unavailable?: boolean;
  onChoose?: () => void;
}) {
  const place = placeLabel(doctor, locations);
  const video = doctor.offersVideo && specialty.videoEligible;
  const body = (
    <>
      <span className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3">
        <span className="min-w-0 break-words font-medium">{clinicianName(doctor)}</span>
        <span className="text-sm">{money.format(doctor.fee)}</span>
      </span>
      <span className={`mt-1 block break-words text-sm ${pressed ? "text-current" : "text-muted"}`}>
        {[place, ageRangeLabel(doctor.patientAges)].filter((part) => Boolean(part)).join(" · ")}
      </span>
      {video ? (
        <span className="mt-2 inline-flex rounded-full bg-chip px-2.5 py-0.5 text-xs font-medium text-on-chip">
          Video
        </span>
      ) : null}
      {unavailable ? <span className="mt-2 block text-sm text-muted">Not taking new patients</span> : null}
    </>
  );

  if (unavailable) {
    return (
      <div className="min-w-0 rounded-card border border-line bg-surface p-[var(--brand-card-pad)] text-ink">
        {body}
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onChoose}
      className={`${choiceClass} ${pressed ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:bg-canvas"}`}
    >
      {body}
    </button>
  );
}

function VisitSummary({
  brand,
  symptom,
  specialty,
  doctor,
  locations,
  forSomeoneElse,
  age,
  patient,
  timeLabel,
}: {
  brand: BrandConfig;
  symptom: Symptom | null;
  specialty: Specialty | null;
  doctor: Doctor | null;
  locations: Location[];
  forSomeoneElse: boolean;
  age: number | null;
  patient: PatientDraft;
  timeLabel: string;
}) {
  const named = [patient.firstName.trim(), patient.lastName.trim()].filter((part) => Boolean(part));
  const who = !forSomeoneElse
    ? "You"
    : age == null
      ? "Someone else"
      : `Someone else, age ${age}`;
  const patientLabel =
    named.length > 0
      ? forSomeoneElse && patient.bookedBy.trim()
        ? `${named.join(" ")}, booked by ${patient.bookedBy.trim()}`
        : named.join(" ")
      : who;
  const place = doctor ? placeLabel(doctor, locations) : null;
  const rows = [
    { label: "Patient", value: patientLabel },
    { label: "Concern", value: symptom?.label ?? "Not chosen yet" },
    { label: "Department", value: specialty?.name ?? "Not chosen yet" },
    { label: "Clinician", value: doctor ? clinicianName(doctor) : "Not chosen yet" },
    { label: "Place", value: place ?? "Not chosen yet" },
    { label: "Time", value: timeLabel },
  ];

  return (
    <aside className="lg:sticky lg:top-6">
      <div className="rounded-card border border-line bg-surface p-6 shadow-[var(--brand-shadow)]">
        <h2 className="font-display text-3xl leading-tight text-ink">Your visit</h2>
        <p className="mt-2 text-muted">This stays beside you while you choose.</p>
        <dl className="mt-4 divide-y divide-line">
          {rows.map((row) => (
            <div key={row.label} className="flex min-w-0 items-baseline justify-between gap-4 py-3">
              <dt className="shrink-0 text-muted">{row.label}</dt>
              <dd className="min-w-0 break-words text-right text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-muted">{brand.patients}</p>
      </div>
    </aside>
  );
}

function visitTime(start: string, mode: Slot["mode"]): string {
  const when = slotWhen(start);
  return `${when.day}, ${when.time} · ${mode === "video" ? "Video" : "In person"}`;
}

function BookingReceipt({
  doctor,
  locations,
  receipt,
  onAnother,
}: {
  doctor: Doctor;
  locations: Location[];
  receipt: { id: string; start: string; mode: Slot["mode"] };
  onAnother: () => void;
}) {
  const place = placeLabel(doctor, locations);
  return (
    <section className="min-w-0 rounded-card border border-line bg-surface p-[var(--brand-card-pad)]">
      <h1 className="font-display text-[length:var(--brand-title)] leading-[1.15] text-ink">Your visit is booked</h1>
      <p className="mt-3 break-words text-ink">
        {visitTime(receipt.start, receipt.mode)} with {clinicianName(doctor)}
        {place ? ` at ${place}` : ""}.
      </p>
      <p className="mt-2 break-words text-sm text-muted">Reference {receipt.id}</p>
      <button
        type="button"
        onClick={onAnother}
        className="mt-4 inline-flex min-h-[var(--brand-control)] items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Choose another time
      </button>
    </section>
  );
}
