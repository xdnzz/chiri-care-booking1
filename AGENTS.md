# Engineering rules

These rules apply to every change in this repository.

## Language

Write all code, types, commit messages, and UI copy in English.

## Comments

Do not add inline or block comments (`//` or `/* */`) in source files. Name functions, types, and variables so the code reads without notes.

## Data access

Every clinical data read and every booking mutation goes through `src/data/api.ts`. Do not import `src/data/data.json` from UI components, pages, or other modules. Do not change dataset values or the default `mockConfig` settings.

## Multi-brand

Maple Family Clinic and Pulse share one booking flow. Theme and behavior come from a typed brand configuration plus CSS semantic tokens (color, type, radius, spacing, density). Components read those tokens and config flags. Adding a third client means a new brand entry and token set, not a rewrite of components.

## Git

Commit on a feature branch with Conventional Commits (`feat:`, `fix:`, `chore:`, and the other standard types). Subject lines are imperative, in English, and describe why the change exists.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
