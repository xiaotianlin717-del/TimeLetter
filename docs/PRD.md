# TimeLetter — Product Brief

## Product intent

TimeLetter helps a person write a private note to a future version of themselves. The product should make writing feel calm and intentional, and should only promise storage, privacy, and delivery capabilities that have been implemented and verified.

## Primary audience and use cases

Students, graduates, young professionals, and personal-journaling users who want to mark a milestone, preserve a feeling, or leave a note for a future birthday or life stage.

## Current prototype scope

- Responsive Chinese marketing/intro page and product explanation.
- Six original CSS envelope/theme previews and six writing starters.
- Local-only draft creation, editing, date selection, autosave, reload recovery, and deletion.
- Clear local-storage disclosure and FAQ about missing cloud, account, reminder, and time-lock services.

## Deferred production scope

Account lifecycle and verified email; cross-device database storage; owner-scoped access controls; protected content and attachments; authoritative server/database time lock; sealing/opening transactions; durable notification worker; email delivery; PDF export; commerce; user data export/deletion; admin operations; deployment and long-term recovery.

## Acceptance criteria for this delivery

1. The landing page renders in Chinese across desktop and mobile layouts.
2. A user can create a draft, choose a future date, edit it, reload the page, reopen it, and delete it in the same browser.
3. Invalid dates and empty/oversized fields are rejected on save.
4. The UI clearly states that data is local and no actual notification or secure time lock exists.
5. Lint, TypeScript, unit tests, and production build complete successfully.

## Product principles

Privacy and truthful capability claims precede decorative features. Browser storage is a convenience for a throwaway prototype, not an acceptable storage strategy for private letters. Commercial launch requires a reviewed product policy and a sustainable retention/backup plan.
