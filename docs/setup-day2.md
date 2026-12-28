# Setup — Week 1, Day 2 (Google Sheet + Apps Script)

> Démonstration uniquement : organisation fictive, données synthétiques.
> Aucune donnée réelle, en particulier aucune donnée d'enfant.

## 1. Prérequis

- Un compte Google dédié au projet (ou le compte de test décidé pour la démo).
- Le fichier `apps-script/Code.gs` de ce dépôt.

## 2. Créer la feuille de calcul

1. Ouvrir https://sheets.new
2. Renommer le fichier : `MJRA — Démo (fictif)`.
3. Menu **Extensions → Apps Script**.
4. Supprimer le contenu par défaut de `Code.gs`, puis coller tout le contenu de `apps-script/Code.gs`.
5. Enregistrer (Ctrl+S).

## 3. Exécuter `setupDemo`

1. Dans l'éditeur Apps Script, choisir la fonction `setupDemo`.
2. Cliquer **Exécuter**.
3. Autoriser le script (écran « Authorization required » → compte → Advanced → Go to project → Allow).
4. Lire le journal d'exécution : il affiche le lien du formulaire et l'adresse email de test.

`setupDemo()` crée :
- Les onglets `Members`, `Attendance`, `Config`.
- 15 membres synthétiques (`MJRA-001` à `MJRA-015`).
- Un Google Form d'inscription (4 champs) lié à la feuille.
- Le déclencheur `onFormSubmit`.

## 4. Tester

1. Ouvrir le lien du formulaire (onglet `Config`, ligne `FORM_URL`).
2. Envoyer une réponse fictive, par exemple `Adhérent 16`, `15-17`, `Informatique`, `Oui`.
3. Vérifier :
   - Une ligne `MJRA-016` apparaît dans `Members`.
   - Un email `[DÉMO MJRA] Carte de membre — MJRA-016` arrive à l'adresse `TEST_EMAIL` avec une carte PDF et un QR.
4. Test manuel possible : exécuter la fonction `testCard()` dans Apps Script.

## 5. Règles de sécurité

- Ne jamais saisir de vrai nom, email, téléphone ou photo d'enfant.
- Le formulaire est public : il ne collecte que 4 champs fictifs.
- Tous les emails de démo sont envoyés uniquement à `TEST_EMAIL`.
- Ne pas partager le classeur publiquement ; le script reste privé.
- Le QR contient seulement `MJRA:<member_id>`.
