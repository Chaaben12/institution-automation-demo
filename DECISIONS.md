# Decision Log

Project: Institution Automation Demo — fictional youth center
Format: lightweight ADR (Architecture Decision Record). Each entry records context, options, decision, and trade-offs.

## D-001 — Build the prototype with Google Workspace (Forms + Sheets + Apps Script)

- **Date:** 2026-12-28
- **Status:** Accepted
- **Context:** Staff (40+) need zero installation and minimal training; there is no server; the institution must own its accounts; budget is zero.
- **Options:** (a) custom web app, (b) Excel + Power Automate, (c) Google Workspace + Apps Script.
- **Decision:** (c) for the MVP; Microsoft equivalent only if the institution already uses Microsoft 365.
- **Consequences:** fast to deploy in a browser, no hosting, institution-owned account; vendor dependency and Apps Script quotas; some UI limits.

## D-002 — Fictional organization and synthetic data only

- **Date:** 2026-12-28
- **Status:** Accepted
- **Context:** Children's data is sensitive; the portfolio must be reusable without legal dependence; the author is in Russia and the target institutions are in Tunisia.
- **Decision:** fictional organization + synthetic data only; public repository; explicit disclaimer in README and guides.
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

## Open questions for the owner

- [ ] Confirm the fictional organization name and activity list.
- [ ] Confirm guide languages: French for staff + Arabic for parents (default: yes).
- [ ] Confirm time budget: 2–3 hours/day for 6 days, or lighter.
