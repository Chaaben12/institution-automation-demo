# Institution Automation Demo

> **Demonstration project — synthetic data only.**
> Independent prototype inspired by a local youth center in Tunisia.
> Not commissioned by, deployed at, or affiliated with the youth center; no real personal data is used.

## Demonstration organization

**دار الشباب القصر قفصة — Maison de Jeunes Gsar Gafsa (MJGG)** — El Ksar, Gafsa (Tunisia).
This repository uses the center's name for a realism-grounded, **independent demonstration prototype**:
it is not official, not commissioned, and not deployed there. All people, attendance and reports are synthetic.

## Live demo (synthetic data only)

- **Registration form:** https://docs.google.com/forms/d/e/1FAIpQLSeQrep_NnU0mpbozS39PEDb6GI_xH4k1zV1DIHZj5qxkajpzw/viewform
- **Attendance web app:** https://script.google.com/macros/s/AKfycbzw9JVYwFwS6zUdhAbPY_gq7Fx5OLhBcsRrZRncGDsM_Wmsw_kpRrv84xXf4lMZSwP7og/exec
- **Demo account:** a test Gmail account (the data is synthetic; the links stay up for portfolio review).
- **Screenshot:** `docs/screenshots/attendance-webapp.png`

Please do not submit real personal data through these links.

## Why this project exists

Small youth centers, kindergartens, and primary schools in Tunisia often manage registrations, attendance, payments, and reports on paper. Staff are often over 40, not comfortable with new software, and have no time for training.

**Design rule:** one clear action → immediate result. No installation, no new account for staff, no complex dashboard.

## MVP workflow (one week)

1. **Registration** — a short online form (4 fields) filled by the member or a parent/guardian.
2. **Membership card** — on submit, a member ID and a PDF card with a QR code are generated and emailed.
3. **Attendance** — staff use a simple web page: select the activity, click the large **"Présent"** button next to a name.
4. **Monthly report** — on the first of each month, a scheduled job builds a PDF summary and emails it to the director.
5. **AI drafting (guarded)** — templates first; optional AI provider with human approval; no real data is sent to any LLM.

## Scope of the one-week sprint

**In scope**
- Google Forms + Google Sheets + Google Apps Script + PDF templates (or Microsoft equivalent if required).
- Synthetic data of 12–20 fake members.
- One-page guide (FR/AR), 90-second video, README, decision log, screenshots.

**Out of scope (later milestones)**
- Real institution deployment or real data.
- External AI API keys.
- AWS infrastructure, Terraform, CI/CD, GuardDuty, Prowler, threat model, incident runbook (see roadmap).
- Camera-based QR scanning (stretch goal only).

## Deliverables at end of the week

| Deliverable | Status |
|---|---|
| Public repository with synthetic data | Done |
| Registration form → member ID → PDF card by email | Tested end to end (`MJGG-016`, `MJGG-017`) |
| One-click attendance web app (idempotent per day) | Deployed and tested (`présent ✓`) |
| Monthly PDF report + scheduled email (1st of month) | Tested (`2026-12`: 30 marks, 15 members) |
| One-page guide (FR staff + AR parents) | Done — `guides/` |
| 90-second video script (+ recording by the author) | Script done — `docs/video-script.md` |
| Privacy & security baseline | Done — `docs/privacy-security-baseline.md` |
| README, DECISIONS.md, scope, screenshots | Done |
| Simulated before/after measurements (clearly labelled) | Done — `docs/metrics.md` |

## Quick start (demo)

1. Create a blank Google Sheet (dedicated demo account).
2. Extensions → Apps Script → paste `apps-script/Code.gs`.
3. Run `setupDemo()` and authorize.
4. Open the Google Form link shown in the `Config` sheet and submit a synthetic response.
5. Check `Members` for the new `MJGG-…` ID and the test email inbox for the PDF card.

Detailed steps: `docs/setup-day2.md`.

## Simulated success metrics (to be measured, not claimed)

These are **estimates to be measured in a simulated scenario**, not client results:
- Registration: staff data entry → 0 minutes (member/parent fills the form).
- Card production: manual → automatic PDF after form submit.
- Attendance: paper list → 1 click per attendee.
- Monthly report: manual compilation → scheduled automatic email.

## Roadmap (cloud security layer — later)

- AWS multi-tenant baseline with Terraform: IAM least privilege, S3 + KMS, CloudTrail, GuardDuty, AWS Budgets.
- CI/CD with GitHub Actions (Checkov, tfsec, Trivy, OIDC to AWS).
- Prowler scan, threat model, incident response runbook, restore test.
- AI guardrails: redaction before LLM, secrets in Secrets Manager, human approval, cost cap.

## Repository layout

```
apps-script/Code.gs     # Google Apps Script (setup, form trigger, PDF card, attendance app, monthly report)
guides/                 # one-page guides: staff (FR), parents (AR)
docs/scope.md           # problem, users, workflow, scope, privacy baseline
docs/setup-day2.md      # step-by-step setup (Google Sheet + Apps Script)
docs/setup-day3.md      # attendance web app deployment + monthly report test
docs/privacy-security-baseline.md  # data inventory, access control, AI governance, limitations
docs/metrics.md         # simulated before/after estimates (clearly labelled) + verified results
docs/video-script.md    # 90-second demo video script and recording checklist
docs/screenshots/       # screenshots of the working demo (synthetic data only)
DECISIONS.md            # architecture and product decision log
data/synthetic/         # synthetic data only (never real data)
```

## Disclaimer

This is an independent portfolio prototype. It was not commissioned by, deployed at, or affiliated with the youth center whose name it uses for context; no real personal data is collected or published.
