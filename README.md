# Chiri Care booking

One booking flow for two clinics. Maple Family Clinic is a slow, guided visit for families. Pulse is a short phone flow for people who already know what they want. Same steps, different voice, type, and layout.

Open [http://localhost:3000](http://localhost:3000). `/` goes to Maple. Pulse is at `/pulse`.

## Run

```bash
npm install
npm run dev
```

`npm run build` compiles the production app. `npm run lint` checks the source. `npx playwright test` checks Maple and Pulse for keyboard focus and axe violations.

The clinic data and the fake network live in `src/data/`. Nothing is persisted. Restarting the dev server clears every booking.

## What a patient can do

Start from a body area and a symptom, or jump straight to a specialty. Emergency symptoms stop the booking and offer a call to 112. A symptom with no department here, such as toothache, ends honestly instead of inventing a clinician.

Booking for someone else takes an optional age. That age only hides clinicians who do not see it. Doctors who are not taking new patients stay on the list, marked as closed. Empty calendars stay visible too.

The signature moment is the confirmation, not a receipt. It turns that specialty’s preparation notes into a checklist, and it states step-free access, parking, and public transport, including when a clinic has none of those. Reschedule and cancel put the time back.

## Decisions

- Both clinics share one page. Voice, type, and layout come from brand config and CSS tokens.
- The audience notes in `brands.json` stay off the screen. Headings are written for patients.
- An optional age filters clinicians. It is not sent with the booking.
- A taken time, or a dropped connection, keeps the names and asks the patient to continue.
- Doctors who are closed to new patients, and doctors with no open times, stay on the list.

## Left out

Bookings are not saved. They live in memory and disappear when the server restarts. There are no accounts, payments, or reminders.

The mock API does not enforce age, new-patient status, or emergencies. The interface does.

## Later

Persist a booking past a restart. A third clinic, when there is one, should be a config entry and a token block, not a new screen.

## Time

About 10 hours on 4 December 2026, from the first commit at 02:07 through this submission pass.

Why the two clinics differ is in [DIRECTION.md](DIRECTION.md). Where the drafts were overridden is in [ai-sessions/](ai-sessions/).
