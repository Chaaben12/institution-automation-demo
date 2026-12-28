# Simulated before/after metrics (clearly labelled estimates)

> **These numbers are estimates, not measurements.** They were calculated from the demo
> workflow (15 synthetic members, 30 attendance marks, 5 activities) and from typical
> manual steps. They have **not** been validated with a real institution.
> Before quoting them in an interview or a real project, run a one-week pilot and measure
> real times with staff. Never present them as real results.

## Assumptions (simulated baseline)

- 15 active members, 5 activities, 3 sessions per activity per month = 15 sessions.
- One registration card per new member; one monthly report per month.
- Manual registration + card creation + filing: **10–15 min** per member (estimate).
- Manual attendance on paper + monthly compilation: **~2 h** per month for 15 members (estimate).
- Manual monthly report (counting, writing, sending): **~1.5 h** per month (estimate).

## Estimated before / after

| Task | Manual (estimated) | Demo prototype | How the prototype does it |
|---|---|---|---|
| Register one member + card | 10–15 min | **< 1 min** of staff typing (form) | Form → `MJRA-NNN` → PDF card with QR emailed automatically |
| Mark a presence | 5–10 s on paper + re-entry later | **1 click** (~2 s) | Attendance web app, idempotent per day |
| Monthly report | ~1.5 h | **0 min** of manual work | Scheduled PDF email on the 1st, logged in `Reports` |
| End-of-month attendance compile | ~2 h | **0 min** | Aggregated directly from `Attendance` |

Estimated staff time saved for the synthetic month: roughly **3–3.5 h per month** on reporting
and presence compilation, plus ~2–3 h for 10 new registrations.

## What was actually verified (measured on the demo, 29 Dec 2026)

- `seedDemoAttendance` produced **30** synthetic attendance marks (15 members, 3 dates).
- `generateMonthlyReport` produced **marks = 30, uniqueMembers = 15**, month `2026-12`.
- Form submit produced the next sequential IDs `MJRA-016` and `MJRA-017`.
- Email delivery confirmed for the card PDF and the monthly report PDF in the test inbox.

## Why keep this slide honest in interviews

Interviewers often ask « how do you know it saves time? ». The defensible answer is:
« I designed for these workloads, documented estimated gains, and would validate them in a
two-week pilot with time-stamped before/after measurements; the repository only claims what
was actually tested: automated ID generation, idempotent attendance, scheduled PDF report. »
