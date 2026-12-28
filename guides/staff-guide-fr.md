# Guide de l'animateur — دار الشباب القصر قفصة / Maison de Jeunes Gsar Gafsa (démonstration)

> **Important :** ce classeur est un **prototype de démonstration indépendant** au nom de
> دار الشباب القصر قفصة — Maison de Jeunes Gsar Gafsa (MJGG). Il n'est ni officiel, ni déployé dans le centre.
> Toutes les données sont **synthétiques** (`Adhérent 01` à `Adhérent 18`).
> N'y saisissez jamais le nom, l'email, le téléphone ou la photo d'une personne réelle.

## Ce que fait l'outil

1. **Inscription** : un formulaire de 4 questions crée un numéro d'adhérent et envoie une carte PDF avec QR.
2. **Présence** : une page web affiche les adhérents par activité ; un clic = présent aujourd'hui.
3. **Rapport mensuel** : le 1er du mois, un PDF récapitulatif part automatiquement par email au directeur.

## 1. Inscrire un nouvel adhérent (1 minute)

1. Ouvrir le lien du formulaire (onglet `Config`, ligne `FORM_URL`).
2. Saisir un **nom synthétique** (ex. `Adhérent 18`).
3. Choisir la tranche d'âge, l'activité, puis l'accord du représentant légal :
   - `Oui` pour un mineur (démonstration),
   - `Sans objet (majeur)` pour un adulte.
4. Cliquer **Envoyer**.
5. Vérifier dans l'onglet `Members` : une nouvelle ligne `MJGG-018` avec le statut `active`.
6. L'email de test reçoit la carte PDF avec le QR code (`MJGG:MJGG-018`).

> Si l'accord est `Non`, la ligne est enregistrée avec le statut `refusé` et **aucune carte** n'est envoyée.

## 2. Pointer les présences (10 secondes par personne)

1. Ouvrir l'application de présence (lien `WEBAPP_URL` dans `Config`).
2. Choisir l'activité en haut (ex. `Théâtre`).
3. Cliquer sur le nom de l'adhérent : le bouton passe en vert **« présent ✓ »**.
4. Cliquer à nouveau le même jour **ne crée pas de doublon**.
5. L'onglet `Attendance` enregistre : date, identifiant, nom, activité, statut `present`.

## 3. Rapport mensuel

- **Automatique** : le 1er de chaque mois vers 8 h (déclencheur `generateMonthlyReport`).
- **Manuel** : dans le classeur, menu **Démo MJGG → Générer le rapport mensuel maintenant**.
- Le PDF `rapport-AAAA-MM.pdf` est envoyé à l'adresse `TEST_EMAIL` et tracé dans l'onglet `Reports`.

Contenu du rapport : membres actifs, séances, présences pointées, membres présents et moyenne par séance, activité par activité.

## 4. En cas de problème

| Problème | Que faire |
|---|---|
| Le bouton reste gris | Recharger la page de présence (F5). |
| Pas de carte reçue | Vérifier `TEST_EMAIL` dans `Config` et le dossier Spam. |
| Pas de rapport | Vérifier `TEST_EMAIL`, puis lancer le rapport manuellement. |
| Lien de présence inaccessible | Redéployer l'application Web (**Déployer → Gérer les déploiements**). |

## 5. Règles à respecter

- Uniquement des **données synthétiques** ; jamais de données d'enfants réelles.
- Ne pas présenter cette démo comme un service officiel du centre.
- Ne pas partager le classeur publiquement : seuls le formulaire et la page de présence sont publics.
- En cas de doute : demander à l'administrateur du compte.
