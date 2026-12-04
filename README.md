# Chiri Care booking

This is an appointment booking app for two clinics that share one flow. Maple Family Clinic is a slower, guided visit for families. Pulse is a short booking for someone on their phone who already knows what they need. The steps are the same. The voice, the type, and the layout change with the clinic.

## Run and test

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). That address redirects to Maple. Pulse is at [/pulse](http://localhost:3000/pulse).

`npm run build` compiles the production app. `npm run lint` checks the source. `npx playwright test` opens both clinics and checks keyboard focus and axe violations.

The clinic data and the fake network live in `src/data/`. Nothing is saved. Restarting the dev server clears every booking.

## Two clinics, one system

Maple and Pulse share one booking app. A brand is a config entry plus CSS tokens for color, type, radius, spacing, and a layout flag.

Maple uses `guided-summary`. On a wide screen, a "Your visit" summary stays beside the steps, and the patient picks a clinician before the full calendar. Headlines are Fraunces. Body text is Plus Jakarta Sans. The targets are large.

Pulse uses `inline-slots`. The page is one narrow column, and the next open times sit on each doctor card. Geist is used for headlines and body text.

A third clinic would be a new voice in `src/data/brands.json`, a matching block in `src/brand/config.ts`, and a `[data-brand]` token set in `src/app/globals.css`. The components would stay as they are.

## What a patient can do

A patient can start from a body area and a symptom, or jump straight to a specialty. An emergency symptom stops the booking and offers a call to 112. A symptom with no department here, such as toothache, ends with a plain explanation and no invented clinician.

Booking for someone else takes an optional name and age. The age only hides clinicians who do not see that age. Doctors who are not taking new patients stay on the list, marked as closed. Doctors with no open times stay visible too.

If the chosen time has just been taken, or the connection drops, the names stay on the form. The patient tries again, or takes the next open time.

## The confirmation

The confirmation is the signature moment. A receipt would only repeat the time the patient already chose. This screen is where the visit becomes something they can prepare for. The specialty's preparation notes turn into a checklist they can tick off. The clinic card says whether there is step-free access, parking, and public transport, and it says so when any of those are missing. Reschedule and cancel release the time back into the schedule.

## Decisions and trade-offs

Both clinics stay on one page, so the names are not lost between routes. Differences live in config and tokens, which keeps a second set of screens from creeping in.

The audience notes in `brands.json` stay off the screen. Those lines are for us. The headings are written the way each clinic would talk to a patient.

Age filters the list and is not sent with the booking. The mock API leaves age, closed panels, and emergencies to the interface. Someone calling `bookAppointment` directly could skip those rules. That was acceptable here, because this front end sits on a fake API.

Bookings live in memory. A restart wipes them. There are no accounts, payments, or reminders. Checklist ticks disappear on refresh too.

## With more time

We would save a booking past a restart. A third clinic would wait until there was a real client to design for, and it would still be config and tokens.

## Time

About 6 hours.

The longer notes on product and engineering choices are in [DIRECTION.md](DIRECTION.md). The places a first draft was changed are in [ai-sessions/](ai-sessions/).
