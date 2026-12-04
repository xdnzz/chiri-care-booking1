# Where we steered the drafts

These are the places a first pass was wrong and we changed it.

**One continuous visit.** The early structure split triage, clinicians, and confirmation into nested routes. That dropped the form between steps. The booking is one flow on `/[brand]`: the patient moves through the stages without leaving the page.

**Pulse is a clinic, not a game.** The first Pulse palette was near-black with neon lime pills. We replaced it with a light canvas (`#F5F6F8`), white cards, dark ink (`#0F1115`), and emerald only for video visits.

**Persona notes stay off the screen.** `brands.json` still holds the internal audience lines (“families, many older patients”, “25 to 40 years old”). Those strings do not render. The headings and helper text are written for patients, in each clinic’s tone, in `src/brand/config.ts`.

**Body areas use Apple emoji.** Abstract icons and system emoji fonts looked muddy off Apple devices. Each area is an Apple emoji image. The image is hidden from assistive tech; the button’s text is the name.

**Keyboard and names follow WCAG.** Focus rings show for keyboard use, not for clicks. Arrow keys move the start options, and only the selected one stays in the tab order. The other patient’s name is `autocomplete="off"` so it is not treated as the current user. `npx playwright test` runs axe on both clinics.

The full transcript of this build is in [cursor-session.md](cursor-session.md). An external chat was only used for quick initial copy and direction brainstorming before building everything here.
