# Setup — Week 1, Day 3 (attendance web app + monthly report)

> Démonstration uniquement : prototype indépendant, données synthétiques.

## 1. Mettre à jour le code

1. Ouvrir le classeur `MJGG — Démo (synthétique)` → **Extensions → Apps Script**.
2. Dans `Code.gs` : **Ctrl+A**, **Delete**, puis coller la nouvelle version de `apps-script/Code.gs`.
3. **Ctrl+S**.
4. Exécuter la fonction **`setupDemo`** une fois :
   - elle ajoute l'onglet `Reports` et programme le rapport mensuel (1er du mois, ~8h) ;
   - aucune nouvelle autorisation n'est nécessaire si le script a déjà été autorisé.

## 2. Déployer l'application de présence (une seule fois)

1. En haut à droite : **Déployer → Nouveau déploiement**.
2. Roue dentée ⚙ → **Application Web**.
3. Description : `Présence MJGG (démo)`.
4. **Exécuter en tant que** : `Moi`.
5. **Qui a accès** : `Tous` (ou `Toute personne disposant du lien`).
6. **Déployer**, puis **Autoriser l'accès** si demandé.
7. Copier l'**URL de l'application Web** (se termine par `/exec`) et l'enregistrer dans l'onglet `Config`, clé `WEBAPP_URL`.

## 3. Tester la présence « en un clic »

1. Ouvrir l'URL `/exec` sur téléphone ou ordinateur.
2. Choisir une activité (ex. `Théâtre`).
3. Cliquer sur `Adhérent 01`, `Adhérent 02`, `Adhérent 03`.
   - Chaque clic passe le bouton en vert « présent ✓ ».
   - Cliquer deux fois ne crée pas de doublon.
4. Vérifier l'onglet `Attendance` : une ligne par membre et par date (`present`).

## 4. Tester le rapport mensuel

1. Dans le classeur, menu **Démo MJGG → Générer le rapport mensuel maintenant**.
2. Vérifier l'email `[DÉMO MJGG] Rapport mensuel — AAAA-MM` avec le PDF `rapport-AAAA-MM.pdf`.
3. Vérifier l'onglet `Reports` : une ligne avec le mois, la date, les compteurs et l'email.

## 5. Règles de sécurité

- L'application Web peut être ouverte par quiconque a le lien : elle n'affiche que des noms fictifs.
- Ne jamais saisir de données réelles ; ne pas réutiliser ce lien pour une vraie institution.
- Le rapport est envoyé uniquement à `TEST_EMAIL`.
