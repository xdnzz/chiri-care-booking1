# Direction

## What we built

A Next.js booking app for Maple Family Clinic and Pulse. Patients move through triage, a clinician and a time, then a confirmation. Both brands read the same dataset through `src/data/api.ts`.

Maple keeps a sticky “Your visit” summary and asks the patient to choose a clinician before the full calendar. Pulse is one narrow column. The next open times sit on each doctor card as pills.

The confirmation is the moment we cared about most. Preparation notes are a checklist the patient can tick. The clinic card states step-free access, parking, and transport, and it says when any of those are missing. Reschedule and cancel call `cancelAppointment`, so the slot shows up again.

## Product choices

The brand briefs in `src/data/brands.json` describe who the clinic is for. Those sentences never appear on screen. Patient-facing lines live in `src/brand/config.ts`, written in each clinic’s tone.

Emergency symptoms never become an appointment. The page shows the advice from the data and a `tel:112` link.

Age is a filter, not a field on the booking. Blank means “show everyone.” `0` is a real age. Anything that is not a whole number from 0 to 120 is an error and does not filter.

A taken slot does not wipe the name form. The UI drops that time and offers the next open one. Network failures on reads are retried quietly. A failed booking is not retried, because holding a slot twice would be worse than asking again.

Doctors with `acceptsNewPatients: false` and doctors with no slots, such as Dr. Luca Bianchi, remain in the list. Nullable titles, bios, and years of experience are simply omitted.

## Engineering choices

Components do not import `data.json`. Pages and client components talk to server actions in `src/components/booking/actions.ts`, which are the only callers of the booking API. Client files may import types from `api.ts`.

A third clinic should be a voice in `brands.json`, a `withVoice` entry, and a `[data-brand]` token block in `src/app/globals.css`. Layout is a flag: `guided-summary` or `inline-slots`. Color, type, radius, and density are CSS variables, so the components stay shared.

`mockConfig` stays at 300–1200ms latency, a 10% error rate, and a contested slot on every sixth id. We did not edit the dataset to make the edge cases go away.

Source files have no comments. Names carry the meaning. Commits follow Conventional Commits.

## Left out

There is no account, payment, reminder, or clinic back office. Bookings live in a `Set` inside the server process and vanish on restart.

The API does not enforce new-patient status, age, video eligibility, or urgency. The interface does. A client that called `bookAppointment` directly could skip those rules.

Checklist ticks are not saved. Refreshing the page loses the visit, the names, and the ticks.

There is no test suite. We checked the flows in the browser, including a 375px width for long names, then `npm run build`.

English only. No third clinic was added, on purpose. The path for one is the config and the tokens, not a new screen.

## Design references

Maple is the neighborhood clinic: warm paper, forest ink, large targets, a serif headline. Display is Fraunces, body is Plus Jakarta Sans. Canvas `#f4f0e6`, cards `#fffdf8`, accent `#1b4332`. Controls are 3.25rem, radius 1.25rem, and the visit summary stays beside the steps on a wide screen.

Pulse was first drawn as black with lime pills. That read as a game, so it was redrawn as a light clinic: canvas `#F5F6F8`, white cards, borders `#E2E8F0`, ink `#0F1115`. Video badges use emerald `#047857` on `#ECFDF5`, darkened just enough for the small label to clear contrast. Geist is both the headline and the body. Controls are 2.5rem, radius 0.75rem, and the page is a single column with the next times on the card.

The keywords in the header — Trusted, Calm, Personal and Fast, Bold, Modern — are the only brief language we kept visible. Everything else was rewritten as something a patient would actually read.
