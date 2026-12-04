"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { Phone } from "lucide-react";
import type { BrandConfig, BrandCopy } from "@/brand";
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
import { AreaIcon } from "@/components/booking/area-icon";
import { bookingFrame } from "@/components/booking/frame";
import { ConfirmationStep, type VisitReceipt } from "@/components/booking/confirmation-step";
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
  "min-h-[var(--brand-control)] w-full min-w-0 rounded-card border px-4 py-3 text-left focus-ring disabled:cursor-not-allowed";

export function TriageStep({ brand, catalog }: { brand: BrandConfig; catalog: TriageCatalog }) {
  const [path, setPath] = useState<Path>("symptom");
  const [areaId, setAreaId] = useState<string | null>(null);
  const [symptomId, setSymptomId] = useState<string | null>(null);
  const [specialtyId, setSpecialtyId] = useState<string | null>(null);
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [forSomeoneElse, setForSomeoneElse] = useState(false);
  const [ageValue, setAgeValue] = useState("");
  const [patientName, setPatientName] = useState("");
  const [stage, setStage] = useState<"triage" | "schedule" | "booked">("triage");
  const [slot, setSlot] = useState<Slot | null>(null);
  const [patient, setPatient] = useState<PatientDraft>({
    firstName: "",
    lastName: "",
    bookedBy: "",
    reason: "",
  });
  const [receipt, setReceipt] = useState<VisitReceipt | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const [scheduleNote, setScheduleNote] = useState<string | null>(null);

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
    setCancelled(false);
    setScheduleNote(null);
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
    setPatientName("");
    setPatient((current) => ({ ...current, firstName: "", lastName: "" }));
    clearSchedule();
  }

  function changePatientName(value: string) {
    setPatientName(value);
    const parts = value.trim().split(/\s+/).filter((part) => part.length > 0);
    setPatient((current) => ({
      ...current,
      firstName: parts[0] ?? "",
      lastName: parts.slice(1).join(" "),
    }));
  }

  function changePatient(next: PatientDraft) {
    setPatient(next);
    setPatientName(
      [next.firstName.trim(), next.lastName.trim()].filter((part) => part.length > 0).join(" "),
    );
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
  const timeLabel =
    cancelled && receipt
      ? `Cancelled · ${visitTime(receipt.start, receipt.mode)}`
      : receipt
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
  const guided = brand.layout === "guided-summary";
  const headingRef = useRef<HTMLHeadingElement>(null);
  const seenStep = useRef<string | null>(null);
  const symptomPathRef = useRef<HTMLButtonElement>(null);
  const specialtyPathRef = useRef<HTMLButtonElement>(null);

  function onPathKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowDown" &&
      event.key !== "ArrowUp"
    ) {
      return;
    }
    event.preventDefault();
    const next: Path = path === "symptom" ? "specialty" : "symptom";
    choosePath(next);
    (next === "symptom" ? symptomPathRef : specialtyPathRef).current?.focus();
  }

  useEffect(() => {
    const step = `${activeStage}:${cancelled}`;
    if (seenStep.current === null || seenStep.current === step) {
      seenStep.current = step;
      return;
    }
    seenStep.current = step;
    headingRef.current?.focus();
  }, [activeStage, cancelled]);

  function openSchedule(doctorId?: string) {
    if (!canSchedule || ageState.error) return;
    if (doctorId) {
      setDoctorId(doctorId);
      setSlot(null);
    }
    setPatient((current) =>
      current.reason.trim() || !symptom ? current : { ...current, reason: symptom.label },
    );
    setReceipt(null);
    setCancelled(false);
    setScheduleNote(null);
    setStage("schedule");
  }

  return (
    <div className={bookingFrame(brand.layout)}>
      <div className="grid min-w-0 gap-[var(--brand-gap)]">
        {activeStage === "schedule" && specialty ? (
          <ScheduleStep
            headingRef={headingRef}
            brand={brand}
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
            note={scheduleNote}
            onBack={() => setStage("triage")}
            onDoctor={(id) => {
              setDoctorId(id);
              setSlot(null);
            }}
            onPick={(id, next) => {
              setDoctorId(id);
              setSlot(next);
            }}
            onSlot={setSlot}
            onPatient={changePatient}
            onBooked={(next) => {
              setReceipt(next);
              setCancelled(false);
              setScheduleNote(null);
              setSlot(null);
              setStage("booked");
            }}
          />
        ) : activeStage === "booked" && receipt && summaryDoctor && specialty ? (
          <ConfirmationStep
            headingRef={headingRef}
            brand={brand}
            specialty={specialty}
            doctor={summaryDoctor}
            location={catalog.locations.find((item) => item.id === summaryDoctor.locationId) ?? null}
            patient={patient}
            receipt={receipt}
            cancelled={cancelled}
            onRescheduled={() => {
              setScheduleNote("Your previous time is open again. Choose a new one.");
              setReceipt(null);
              setCancelled(false);
              setSlot(null);
              setStage("schedule");
            }}
            onCancelled={() => setCancelled(true)}
            onBookAgain={() => {
              setReceipt(null);
              setCancelled(false);
              setScheduleNote(null);
              setSlot(null);
              setStage("schedule");
            }}
          />
        ) : (
        <>
        <section>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="max-w-xl font-display text-[length:var(--brand-title)] leading-[1.15] text-ink outline-none"
          >
            {brand.copy.introTitle}
          </h1>
          <p className="mt-3 max-w-xl text-muted">{brand.copy.introBody}</p>
        </section>

        <div
          role="radiogroup"
          aria-label="How do you want to start?"
          className="grid gap-2 sm:grid-cols-2"
        >
          <PathOption
            checked={path === "symptom"}
            title={brand.copy.symptomStartTitle}
            detail={brand.copy.symptomStartDetail}
            onSelect={() => choosePath("symptom")}
            onKeyDown={onPathKeyDown}
            buttonRef={symptomPathRef}
          />
          <PathOption
            checked={path === "specialty"}
            title={brand.copy.specialtyStartTitle}
            detail={brand.copy.specialtyStartDetail}
            onSelect={() => choosePath("specialty")}
            onKeyDown={onPathKeyDown}
            buttonRef={specialtyPathRef}
          />
        </div>

        <SomeoneElse
          title={brand.copy.someoneElseTitle}
          detail={brand.copy.someoneElseDetail}
          on={forSomeoneElse}
          nameValue={patientName}
          ageValue={ageValue}
          error={ageState.error}
          onToggle={toggleSomeoneElse}
          onNameChange={changePatientName}
          onAgeChange={(value) => {
            setAgeValue(value.replace(/\D/g, "").slice(0, 3));
            setDoctorId(null);
            setSlot(null);
          }}
        />

        {path === "symptom" ? (
          <SymptomPath
            copy={brand.copy}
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
            heading={brand.copy.specialtyHeading}
            catalog={catalog}
            specialty={specialty}
            onSpecialty={chooseSpecialty}
          />
        )}

        {guided && specialty && symptom?.urgency !== "emergency" && staffedIds([specialty.id], catalog.doctors).length > 0 ? (
          <DoctorList
            heading={brand.copy.cliniciansHeading}
            specialty={specialty}
            bookable={bookable}
            closed={closed}
            chosenId={chosen?.id ?? null}
            age={matchedAge}
            locations={catalog.locations}
            money={money}
            onChoose={(id) => openSchedule(id)}
          />
        ) : null}
        {!guided && canSchedule ? (
          <button
            type="button"
            disabled={ageState.error != null}
            onClick={() => openSchedule()}
            className="inline-flex min-h-[var(--brand-control)] w-fit items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            {chosen ? brand.copy.chooseTime : brand.copy.seeClinicians}
          </button>
        ) : null}
        </>
        )}
      </div>

      {guided ? (
      <VisitSummary
        title={brand.copy.summaryTitle}
        body={brand.copy.summaryBody}
        symptom={symptom}
        specialty={specialty}
        doctor={summaryDoctor}
        locations={catalog.locations}
        forSomeoneElse={forSomeoneElse}
        age={matchedAge}
        patient={patient}
        timeLabel={timeLabel}
      />
      ) : null}
    </div>
  );
}

function PathOption({
  checked,
  title,
  detail,
  onSelect,
  onKeyDown,
  buttonRef,
}: {
  checked: boolean;
  title: string;
  detail: string;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  buttonRef: Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      role="radio"
      aria-checked={checked}
      tabIndex={checked ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={`${choiceClass} ${checked ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:bg-canvas"}`}
    >
      <span className="block font-medium">{title}</span>
      <span className={`mt-1 block text-sm ${checked ? "text-current" : "text-muted"}`}>{detail}</span>
    </button>
  );
}

function SomeoneElse({
  title,
  detail,
  on,
  nameValue,
  ageValue,
  error,
  onToggle,
  onNameChange,
  onAgeChange,
}: {
  title: string;
  detail: string;
  on: boolean;
  nameValue: string;
  ageValue: string;
  error: string | null;
  onToggle: () => void;
  onNameChange: (value: string) => void;
  onAgeChange: (value: string) => void;
}) {
  return (
    <section className="rounded-card border border-line bg-surface p-[var(--brand-card-pad)]">
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-expanded={on}
        aria-controls={on ? "patient-age" : undefined}
        onClick={onToggle}
        className="flex min-h-[var(--brand-control)] w-full items-center justify-between gap-4 text-left focus-ring"
      >
        <span>
          <span className="block font-medium text-ink">{title}</span>
          <span className="mt-1 block text-sm text-muted">{detail}</span>
        </span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full ${on ? "bg-accent" : "bg-[var(--brand-track)]"}`}
        >
          <span
            className={`inline-block size-5 rounded-full bg-surface ${on ? "translate-x-6" : "translate-x-1"}`}
          />
        </span>
      </button>
      {on ? (
        <div id="patient-age" className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
          <label className="grid min-w-0 gap-2.5">
            <span className="text-sm font-medium text-ink">
              {"Patient's name"} <span className="font-normal text-muted">Optional</span>
            </span>
            <input
              value={nameValue}
              onChange={(event) => onNameChange(event.target.value)}
              autoComplete="off"
              className="min-h-12 w-full rounded-card border-2 border-[var(--brand-track)] bg-canvas px-4 py-3 text-ink focus-ring"
            />
          </label>
          <label className="grid min-w-0 gap-2.5">
            <span className="text-sm font-medium text-ink">
              Patient age <span className="font-normal text-muted">Optional</span>
            </span>
            <input
              value={ageValue}
              onChange={(event) => onAgeChange(event.target.value)}
              inputMode="numeric"
              maxLength={3}
              autoComplete="off"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "patient-age-error" : undefined}
              className="min-h-12 w-full rounded-card border-2 border-[var(--brand-track)] bg-canvas px-4 py-3 text-ink focus-ring"
            />
            {error ? (
              <span id="patient-age-error" role="alert" className="text-sm text-alert">
                {error}
              </span>
            ) : null}
          </label>
        </div>
      ) : null}
    </section>
  );
}

function SymptomPath({
  copy,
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
  copy: BrandCopy;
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
      <h2 className="font-display text-2xl text-ink">{copy.areaHeading}</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {catalog.bodyAreas.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={area?.id === item.id}
            onClick={() => onArea(item.id)}
            className={`${choiceClass} flex items-center gap-2.5 ${area?.id === item.id ? "border-accent bg-accent text-on-accent" : "border-line bg-surface text-ink hover:bg-canvas"}`}
          >
            <AreaIcon id={item.id} className="size-5 shrink-0" />
            <span className="min-w-0 break-words">{item.name}</span>
          </button>
        ))}
      </div>
      {area ? (
        <>
          <h2 className="font-display text-2xl text-ink">{copy.symptomHeading}</h2>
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
        <p className="text-muted">{copy.areaHint}</p>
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
          <h2 className="font-display text-2xl text-ink">{copy.departmentHeading}</h2>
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
          <p className="text-ink" role="status">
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
  heading,
  catalog,
  specialty,
  onSpecialty,
}: {
  heading: string;
  catalog: TriageCatalog;
  specialty: Specialty | null;
  onSpecialty: (id: string) => void;
}) {
  return (
    <section className="grid gap-3">
      <h2 className="font-display text-2xl text-ink">{heading}</h2>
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
        className="mt-4 inline-flex min-h-[var(--brand-control)] items-center gap-2 rounded-full bg-alert px-5 font-medium text-on-alert focus-ring-alert"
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
        className="mt-4 inline-flex min-h-[var(--brand-control)] items-center rounded-full bg-accent px-5 font-medium text-on-accent focus-ring"
      >
        {action}
      </button>
    </div>
  );
}

function DoctorList({
  heading,
  specialty,
  bookable,
  closed,
  chosenId,
  age,
  locations,
  money,
  onChoose,
}: {
  heading: string;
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
      <h2 className="font-display text-2xl text-ink">{heading}</h2>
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
      <span className="block min-w-0 break-words font-medium leading-snug">{clinicianName(doctor)}</span>
      <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-sm tabular-nums">{money.format(doctor.fee)}</span>
        {video ? (
          <span className="inline-flex rounded-full bg-chip px-2.5 py-1 text-xs font-medium text-on-chip">
            Video
          </span>
        ) : null}
      </span>
      <span className={`mt-2 block break-words text-sm leading-snug ${pressed ? "text-current" : "text-muted"}`}>
        {[place, ageRangeLabel(doctor.patientAges)].filter((part) => Boolean(part)).join(" · ")}
      </span>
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
  title,
  body,
  symptom,
  specialty,
  doctor,
  locations,
  forSomeoneElse,
  age,
  patient,
  timeLabel,
}: {
  title: string;
  body: string;
  symptom: Symptom | null;
  specialty: Specialty | null;
  doctor: Doctor | null;
  locations: Location[];
  forSomeoneElse: boolean;
  age: number | null;
  patient: PatientDraft;
  timeLabel: string;
}) {
  const name = [patient.firstName.trim(), patient.lastName.trim()].filter((part) => part.length > 0).join(" ");
  const booker = patient.bookedBy.trim();
  const subject = !forSomeoneElse
    ? name || "You"
    : name
      ? age == null
        ? name
        : `${name}, age ${age}`
      : age == null
        ? "Someone else"
        : `Someone else, age ${age}`;
  const patientLabel = forSomeoneElse && booker ? `${subject}, booked by ${booker}` : subject;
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
      <div className="rounded-card border border-line bg-surface p-[var(--brand-card-pad)] shadow-[var(--brand-shadow)]">
        <h2 className="font-display text-3xl leading-tight text-ink">{title}</h2>
        <p className="mt-2 text-muted">{body}</p>
        <dl className="mt-4 divide-y divide-line">
          {rows.map((row) => (
            <div key={row.label} className="flex min-w-0 items-baseline justify-between gap-4 py-3">
              <dt className="shrink-0 text-muted">{row.label}</dt>
              <dd className="min-w-0 break-words text-right text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}

function visitTime(start: string, mode: Slot["mode"]): string {
  const when = slotWhen(start);
  return `${when.day}, ${when.time} · ${mode === "video" ? "Video" : "In person"}`;
}
