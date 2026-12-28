# Video script — 90 seconds (Week 1 demo)

Format: screen recording, French voice-over (subtitles in Arabic optional).
Before recording: reload the form page and the attendance page; remove or hide any personal
browser tabs/emails. Use **only** the synthetic account. Duration target: 90 s (max 120 s).

| Time | Screen | Voice-over (FR) |
|---|---|---|
| 0–8 s | Title card: `Démo — دار الشباب القصر قفصة / Maison de Jeunes Gsar Gafsa` + note « données synthétiques uniquement » | « Voici une démonstration d'automatisation pour une maison de jeunes : inscriptions, présences et rapport mensuel. » |
| 8–25 s | Open the registration form, fill `Adhérent 18`, `15-17`, `Informatique`, `Oui`, click `Envoyer` | « L'inscription tient en quatre questions. En un clic, l'adhérent reçoit un numéro et une carte PDF avec QR code. » |
| 25–40 s | Show `Members` sheet: new row `MJGG-018`, `active`; open Gmail card email and PDF | « Le numéro est généré automatiquement, la carte part par email. Ici, l'adhérent 18 vient d'être créé. » |
| 40–58 s | Open attendance web app `/exec`, pick `Théâtre`, click `Adhérent 01` → green `présent ✓` | « Côté animateurs, la feuille de présence est une page web : un clic suffit, et un second clic ne crée pas de doublon. » |
| 58–72 s | Show Gmail report email with `rapport-2026-12.pdf`, open PDF briefly | « Le premier de chaque mois, un rapport PDF part automatiquement au directeur : présences, membres actifs, moyenne par séance. » |
| 72–90 s | `Démo MJGG → Générer le rapport mensuel maintenant`, show `Reports` sheet row | « Le rapport peut aussi être lancé à la main depuis le menu. Tout le projet est documenté : décisions, sécurité, limites — et 100 % des données sont synthétiques. » |

Closing text on screen: `Code, décisions et guide : github.com/Chaaben12/institution-automation-demo`

## Recording checklist

1. Fresh form response `Adhérent 19` (or reuse 18 if not yet used) — show the thank-you message.
2. Check `Members` row before/after; blur nothing personal because nothing is personal.
3. Attendance page: reload so the green state is visible for the clicked member.
4. Gmail: search `MJGG`, show subject and PDF attachment; do **not** open the profile menu.
5. Recording tool: OBS (or Windows Xbox Game Bar `Win+G`) — 1080p, microphone on.
6. Shorten pauses; if over 100 s, cut the manual-report menu scene (72–90 s) first.

## What to say if an interviewer asks « why did you do this? »

- « The staff are over 40 and non-technical: I reduced every action to one green click and
  removed all typing where possible (decision D-003). »
- « I chose Google Workspace because it needs zero installation and no server (D-001). »
- « No AI provider is called with member data; texts are deterministic templates (D-004). »
- « The repository contains only synthetic data and states clearly that it is an independent prototype, not affiliated with the youth center (D-002, D-011). »
