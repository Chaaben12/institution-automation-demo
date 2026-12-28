# Decision Log

Project: Institution Automation Demo — دار الشباب القصر قفصة / Maison de Jeunes Gsar Gafsa (MJGG), independent demonstration prototype
Format: lightweight ADR (Architecture Decision Record). Each entry records context, options, decision, and trade-offs.

## D-001 — Build the prototype with Google Workspace (Forms + Sheets + Apps Script)

- **Date:** 2026-12-28
- **Status:** Accepted
- **Context:** Staff (40+) need zero installation and minimal training; there is no server; the institution must own its accounts; budget is zero.
- **Options:** (a) custom web app, (b) Excel + Power Automate, (c) Google Workspace + Apps Script.
- **Decision:** (c) for the MVP; Microsoft equivalent only if the institution already uses Microsoft 365.
- **Consequences:** fast to deploy in a browser, no hosting, institution-owned account; vendor dependency and Apps Script quotas; some UI limits.

## D-002 - Named after a real youth center, synthetic data only (superseded name in D-011)

- **Date:** 2026-12-28
- **Status:** Superseded in part by D-011
- **Context:** Children's data is sensitive; the portfolio must be reusable without legal dependence; the author is in Russia and the target institutions are in Tunisia.
- **Decision:** independent demonstration prototype using the name of دار الشباب القصر قفصة — Maison de Jeunes Gsar Gafsa for context, with **synthetic data only**, a public repository, an explicit disclaimer in README and guides, and no claim of official affiliation, commissioning, or deployment.
- **Consequences:** no claim of real deployment; portfolio remains defensible; optional real institution collaboration is limited to presentation/workshop and never includes real data in this repository.

## D-003 — One-click staff UX; no new software or dashboard

- **Date:** 2026-12-28
- **Status:** Accepted
- **Context:** The main users are staff over 40 with low tech confidence and no time for training. The director should not have to log in to look for reports.
- **Decision:** one primary green action per screen; staff never type when a click suffices; reports are delivered by email; defaults replace choices.
- **Consequences:** fewer features per screen; advanced configuration is deferred.

## D-004 — AI behind human approval; template-first

- **Date:** 2026-12-28
- **Status:** Accepted
- **Context:** AI drafting is useful but risky with minors' data; external API availability and payment from Russia are uncertain; guardrails are part of the cloud-security learning goal.
- **Decision:** deterministic templates for the MVP; define a provider-agnostic AI interface with a mock provider; no real data to any LLM; human approval before sending.
- **Consequences:** less "magic" in the demo; safer, cheaper, easier to defend in interviews; a real provider can be added later (e.g. YandexGPT/GigaChat/local Ollama or any legally available provider).

## D-005 — Public repository, no secrets, no real data

- **Date:** 2026-12-28
- **Status:** Accepted
- **Context:** The portfolio needs visibility; leaks are costly.
- **Decision:** public repository containing synthetic data only; secrets only in script properties/Secrets Manager; no real emails, names, or phone numbers.
- **Consequences:** strict data hygiene at every step; all demo emails are routed to the owner's test address.

## D-006 - Attendance as a Google Apps Script web app

- **Date:** 2026-12-29
- **Status:** Accepted
- **Context:** Staff need zero-install attendance, and the page must work on a phone with one click per member.
- **Options:** (a) a second Google Form per member, (b) an editable Sheet with checkboxes, (c) a bound Apps Script web app.
- **Decision:** (c) `doGet` serves a single self-contained HTML page; the client only sends a `member_id`, and `recordAttendance` re-validates it server-side.
- **Consequences:** needs a one-time manual deployment (`Execute as me`, `Access: anyone`); duplicates prevented per `(date, member_id)`; anyone with the link can view the synthetic roster and mark attendance (accepted for the demo; PIN/authenticated deployment planned for a real pilot).

## D-007 - Monthly report by scheduled PDF email, not a dashboard

- **Date:** 2026-12-29
- **Status:** Accepted
- **Context:** The director does not want to log in just to read numbers.
- **Decision:** `generateMonthlyReport` aggregates from the `Attendance` sheet (per activity: active members, sessions, marks, members present, average per session), builds a PDF via a temporary Google Doc, emails it to `TEST_EMAIL`, logs a row in `Reports`, and is scheduled on day 1 at ~8h. A spreadsheet menu `Démo MJGG` allows a manual run.
- **Consequences:** reports live in the inbox; no dashboard to maintain; email quota limits noted.

## D-008 - Normalise dates stored as Date objects

- **Date:** 2026-12-29
- **Status:** Accepted
- **Context:** Google Sheets converts `yyyy-MM-dd` strings to `Date` values; the first end-to-end report test produced 0 marks because month filtering compared strings.
- **Decision:** `readAttendance_` formats `Date` values with the configured timezone (`Europe/Moscow`) before comparison; `String` values are sliced safely.
- **Consequences:** verified result `marks = 30, uniqueMembers = 15` for `2026-12`. Timezone is explicit in `Config` and can be changed per tenant.

## D-009 - Fix PDF card builder after production-style logs

- **Date:** 2026-12-29
- **Status:** Accepted
- **Context:** The first real form submission created `MJGG-016` but the email failed: `TypeError: Cannot read properties of null (reading 'setBold')` at `generateMembershipCard_`.
- **Decision:** do not chain `Paragraph.setText(...).setBold(...)`; call `setText` on the paragraph variable, then style the same object.
- **Consequences:** card email delivered with PDF attachment and QR code for the next submission (`MJGG-017`); fixed in commit `4905cd2`.

## D-010 - Demo helper functions stay in the script

- **Date:** 2026-12-29
- **Status:** Accepted
- **Context:** The demo needs repeatable synthetic attendance data and a manual email test without UI clicks.
- **Decision:** keep `seedDemoAttendance`, `demoCheckInToday`, `testCard` and `ping` as clearly labelled demo helpers; they only touch synthetic members.
- **Consequences:** `seedDemoAttendance` is idempotent per `(member_id, date)`; helpers are excluded from the real-institution migration path.

## Resolved questions

- [x] Organization name: **دار الشباب القصر قفصة — Maison de Jeunes Gsar Gafsa (MJGG)** (independent demo; see D-011); activities: Théâtre, Football, Informatique, Musique, Aide aux devoirs.
- [x] Guide languages: French for staff + Arabic for parents.
- [x] Time budget: 6 working days per demo; 3 demo weeks + 12 study weeks recommended (15 weeks total).
- [x] Browser/account: dedicated test Google account; all demo email is routed to `TEST_EMAIL` (owner's test inbox).

## D-011 - Rename the demonstration organization to دار الشباب القصر قفصة / Maison de Jeunes Gsar Gafsa

- **Date:** 2026-12-29
- **Status:** Accepted
- **Context:** The owner wants the demo to speak to a real local context in Gafsa instead of a fully invented name.
- **Decision:** replace « Maison des Jeunes Rêve & Action (fictif) » by دار الشباب القصر قفصة — Maison de Jeunes Gsar Gafsa (MJGG); member ID prefix becomes `MJGG-`, QR payload `MJGG:<id>`, email tags `[DÉMO MJGG]`, menu `Démo MJGG`, web-app title `Présence — MJGG (démo)`. The prototype stays **independent**: not commissioned, not affiliated, not deployed; only synthetic data; explicit independence note in README, guides and script header. Live spreadsheet, form title and seed data were reset to `MJGG-001..015` with the same structure.
- **Consequences:** existing `MJRA-*` test rows and emails belong to the old name and are not referenced any more; all public docs now use the new name.
