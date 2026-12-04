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

After a time is held, the confirmation is a checklist of that specialty’s preparation notes, plus how to reach the building: step-free access, parking, and public transport, including when a clinic has none of those. Reschedule and cancel put the time back.

Why the two clinics differ, and what we deliberately did not build, is in [DIRECTION.md](DIRECTION.md). Where the drafts were overridden is in [ai-sessions/](ai-sessions/).
