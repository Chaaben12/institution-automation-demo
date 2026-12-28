# Privacy & security baseline — Week 1 demo

Scope: the independent youth-center demonstration prototype (Google Sheets + Apps Script), using the name of دار الشباب القصر قفصة — Maison de Jeunes Gsar Gafsa (MJGG) without affiliation.
Status: **demo / synthetic data only**. Nothing here is a claim of production hardening;
it documents the minimum baseline respected by the prototype and the next controls planned
for the cloud-security layer.

## 1. Data inventory (all synthetic)

| Data | Where | Real data? |
|---|---|---|
| `member_id`, `display_name` (`Adhérent NN`) | `Members` sheet, PDF card | No |
| `age_group` (12-14 / 15-17 / 18-25), `activity`, consent answer | `Members` sheet, PDF card | No |
| Attendance rows (date, member id, activity, `present`) | `Attendance` sheet | No |
| Monthly aggregates | `Reports` sheet, report PDF | No |
| Recipient email | `Config` key `TEST_EMAIL` | Owner's own test address only |
| QR payload | `MJGG:<member_id>` | No personal data |

Rules: no real names, emails, phones, photos, health or school information; no children's data.
Every generated document carries the note « document de démonstration — données synthétiques ».

## 2. Access control

- **Spreadsheet and script:** private to the owner account; only the owner is editor.
- **Registration form:** public by nature; collects 4 fields only and does not collect email addresses
  (`setCollectEmail(false)`), no one-response limit needed for synthetic tests.
- **Attendance web app:** deployed as `Execute as: me` / `Access: anyone` so staff need no Google account.
  It exposes only `member_id`, `display_name` (synthetic) and today's presence state.
  It cannot edit members, change config, or read `Config`.
- **Email delivery:** every demo email is sent to `TEST_EMAIL` only; no synthetic member receives anything.

## 3. Server-side input handling (Apps Script)

- `onFormSubmit` reads only the 4 expected question titles; missing answers are rejected and logged.
- Consent gate: `Oui` or `Sans objet (majeur)` → `active` + card; `Non` → `refusé`, no card.
- `recordAttendance(memberId)` re-validates the id against active members in `Members`
  (the client never supplies the name, activity, or status).
- Duplicate protection: one `present` row per `(date, member_id)`; re-clicking never duplicates.
- Date aggregation normalises Google Sheets `Date` objects using the configured timezone
  (`Europe/Moscow` in the current demo account), avoiding off-by-one month bugs.
- No `eval`, no dynamic code, no external registry at runtime except the QR image API
  (`api.qrserver.com`, receives only `MJGG:<member_id>` — no personal data).

## 4. AI governance

- `AI_MODE = template` in `Config`: all texts (card, report, emails) are deterministic templates.
- No member data is sent to any LLM; a future provider stays behind a human-approval step.

## 5. Known limitations / accepted risks (demo)

| Risk | Why accepted now | Planned control (later week) |
|---|---|---|
| Anyone with the `/exec` link can view the synthetic roster and mark attendance | Demo usability for staff without accounts | Shared secret/PIN, or authenticated deployment for a real institution |
| Google account owner is the author's personal Gmail | Demo only | Dedicated work account before any real pilot |
| Data at rest protected by Google account security only | No real data | Least-privilege service account, audit logging (Drive/Workspace logs), backup/export policy |
| Timezone inherited from the spreadsheet | Acceptable for synthetic data | Explicit config validated at setup |
| Secrets: none stored in the repository | — | Any future API key → Script Properties or Secrets Manager, never in Git |
| Repo history contains no credentials | Verified by review/search | Add gitleaks pre-commit / CI check when the repo gains CI |

## 6. Verification performed (29 Dec 2026)

- Form → new `MJGG-016` / `MJGG-017` rows created as `active`.
- Card email received with PDF attachment (`carte-MJGG-017.pdf`) and QR code.
- Attendance web app lists active members, shows `présent ✓` after recording.
- Duplicate-protection logic verified through idempotent `recordAttendance` calls.
- Monthly report emailed (`rapport-2026-12.pdf`) and logged in `Reports`.
- Failed trigger run (`TypeError` on `Paragraph.setText`) identified from execution logs and fixed;
  report date-normalisation bug found by an end-to-end test (0 marks) and fixed (30 marks / 15 members).
