# Scope — Youth Center Automation Demo (MJGG)

Organization: **دار الشباب القصر قفصة — Maison de Jeunes Gsar Gafsa (MJGG)** — independent demonstration prototype (not affiliated, not deployed).
Sprint: 6 working days (Day 7 = rest/buffer). All data is synthetic.

## 1. Problem statement

A small youth center tracks members, attendance, and monthly activity figures on paper. Registration requires staff data entry, attendance is not reliably recorded, and the monthly report is compiled by hand. Staff are often over 40 and have little time or confidence with new software.

## 2. Users and needs

| User | Need | Constraint |
|---|---|---|
| Staff member (40+) | Record attendance in seconds | No training, no new app, big buttons |
| Member / parent | Register without paper | Short form, works on a phone |
| Director | Receive a clear monthly report | Does not want to log in to find it |
| Demo owner (portfolio) | Defensible, privacy-safe project | Synthetic data only |

## 3. MVP workflow

```
Member/parent
   │  short form (4 fields)
   ▼
Google Form ──► Google Sheet (members) ──► onFormSubmit trigger
                                              │
                                              ├─► generate member ID
                                              ├─► generate PDF card with QR
                                              └─► email card to test address

Staff (web app)
   │ select activity → one large "Présent" button
   ▼
Attendance sheet (timestamp) ──► monthly trigger (1st, 08:00)
                                      │
                                      ├─► aggregate numbers
                                      ├─► fill report template (optional AI draft, human approval)
                                      └─► email PDF report to director
```

## 4. In scope (one week)

- Fictional organization details and synthetic dataset (12–20 members).
- Registration form with 4 fields: display name, age group, activity, guardian consent.
- Member ID + PDF membership card with QR (QR encodes member ID only).
- Simple attendance web page with large buttons.
- Scheduled monthly PDF summary sent to the owner's test address.
- One-page guide (FR for staff, AR for parents), 90-second video, README, decision log.

## 5. Out of scope

- Real institution deployment, real data, real children's data.
- Payments, SMS/WhatsApp integrations, mobile app.
- External AI API, camera QR scanning (stretch goal).
- AWS multi-tenant infrastructure (later cloud-security phase).

## 6. Privacy and security baseline (for this demo)

- Synthetic data only; names are "Adhérent 01…" and emails use `example.invalid`.
- No needless fields: no address, no phone, no health data.
- The demo account is owned by the portfolio owner; sharing is restricted.
- PDFs and reports go to the owner's configured test address, never to synthetic `example.invalid` addresses.
- No real data in screenshots, guides, video, GitHub, or AI prompts.
- Each demo file carries the synthetic-data disclaimer (and the independence note from the README).

## 7. Simulated metrics (measured on synthetic scenario, clearly labelled)

| Task | Manual baseline (to be timed) | Demo target |
|---|---|---|
| New member registration | Staff re-types paper form | 0 min staff entry |
| Membership card | Manual design/print | automatic PDF on submit |
| Attendance | Paper sheet re-typed | 1 click per attendee |
| Monthly report | Manual count + write | scheduled PDF email |

Baseline times will be measured during Day 4–5 and labelled **simulated**, never presented as client results.

## 8. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Google unavailable from Russia | Use Microsoft Forms + Excel + OneDrive/Apps equivalent |
| Apps Script quotas | Small dataset; test mode routes emails to owner only |
| Accidental real data | Synthetic-only rule; review before each commit |
| AI hallucination in reports | Numbers come from formulas; AI (if enabled) drafts text with human approval |
| Scope creep | Stretch items (QR camera scan, Looker dashboard) only after MVP |
