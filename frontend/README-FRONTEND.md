# TaskFlow — Frontend React

## Installation

Depuis ce dossier :

```powershell
npm install
npm run dev
```

Le frontend utilise le proxy Vite configuré dans `vite.config.ts` pour envoyer `/api` vers `http://localhost:8080`. Démarrez donc le backend Spring Boot avant de tester les tâches.

## Vérification de production

```powershell
npm run build
```

## Pages

- `/dashboard` : statistiques, recherche, filtres et CRUD des tâches.
- `/tasks` : liste complète, recherche, filtres, création, changement de statut et suppression.
- `/calendar` : aperçu des tâches. Le backend actuel ne stocke pas de date d'échéance, donc aucune tâche n'est placée sur un jour précis.
- `/settings` : profil et préférences d'interface locales à la session. Le backend actuel ne fournit pas d'API pour enregistrer ces préférences.

Les données de tâches sont partagées entre les pages via `TasksContext` et stockées côté serveur par l'API Spring Boot.
