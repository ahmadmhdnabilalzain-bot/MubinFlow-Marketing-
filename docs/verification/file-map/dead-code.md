# Source files no route, import or test reaches

For the lead to decide after merge 3. None is on the deletion list.

- apps/web/src/components/client/host-backup.tsx
  The "is your host's backup made?" card; no page shows it. Maybe unwired.
- apps/web/src/server/notify-run.ts
  Starts the real notifier when keys are set; only a live-run script calls
  it. Maybe unwired.
- apps/web/src/components/client/copy-button.tsx
  A copy-to-clipboard button no page uses.
- apps/web/src/components/client/launch-words.ts
  Joins long launch-screen messages kept in numbered parts; no importer.
- packages/studio/src/core/sheets.ts
  Hand-run script drawing motion study sheets.
- packages/studio/src/core/sheets-more.ts
  Part of the same sheet script.
- packages/studio/src/core/sheets-svg.ts
  Part of the same sheet script.
