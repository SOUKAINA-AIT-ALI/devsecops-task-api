# Partie 4 — Analyse statique avec Semgrep

## Scan de référence

Semgrep Community Edition a été lancé dans Docker depuis la racine du dépôt. L’image utilisée a été récupérée depuis `semgrep/semgrep:latest`; son digest observé au téléchargement est `sha256:2408c330d17e5454690bb878ecbe48161ca20dca131c763128f0dc4b01e27d40`.

Commande exécutée sous PowerShell :

```powershell
docker run --rm -v "${PWD}:/src:ro" -w /src semgrep/semgrep semgrep scan --config p/java --metrics=off /src
```

Résultat observé :

- analyse terminée avec succès ;
- 17 fichiers suivis par Git examinés comme cibles potentielles ;
- 6 fichiers Java analysés ;
- 60 règles Java exécutées ;
- 0 alerte détectée ;
- 1 fichier ignoré par les règles `.semgrepignore`.

Cela constitue le résultat de référence sur le code actuel. L’absence d’alerte signifie que ces règles n’ont rien détecté ; elle ne prouve pas l’absence de toute vulnérabilité. Le jeu `p/java` comprend aussi des règles qui nécessitent Semgrep Pro ; le scan observé a exécuté les 60 règles disponibles sans connexion Pro ([jeu de règles Java](https://semgrep.dev/p/java)). Aucun faux positif n’a été relevé dans ce scan, puisqu’il n’a produit aucune alerte.

## Intégration dans GitHub Actions

Le workflow `.github/workflows/ci.yml` contient maintenant un job `semgrep` séparé sur `ubuntu-latest`. Il lance le même scan `p/java` dans l’image Docker Semgrep référencée par le digest observé.

Le job a été ajouté localement. Son résultat dans GitHub Actions reste à confirmer lors de la prochaine pull request. L’intégration exécute le scan ; la définition de seuils qui bloquent une fusion sera traitée avec les Security Gates de la partie 10.

## Suite des expérimentations

Une expérimentation a été réalisée sur la branche locale `lab/semgrep-sast` avec une classe temporaire `SemgrepDemo.java`.

Le premier essai utilisait `java.util.Random` pour produire un jeton. Le profil `p/java` utilisé n’a pas signalé cet exemple ; il n’est donc pas retenu comme preuve de détection.

Le défaut contrôlé a ensuite été remplacé par l’utilisation de MD5 :

```java
MessageDigest digest = MessageDigest.getInstance("MD5");
```

Résultat du scan :

- 7 fichiers Java analysés et 60 règles exécutées ;
- 1 finding bloquant, règle `java.lang.security.audit.crypto.use-of-md5.use-of-md5` ;
- fichier signalé : `src/main/java/ma/enset/taskapi/SemgrepDemo.java`.

La correction a remplacé `MD5` par `SHA-512`, conformément à l’autofix proposé par Semgrep. Le scan suivant a terminé avec succès et a produit 0 finding sur les 7 fichiers Java analysés avec les mêmes 60 règles.

La classe était uniquement destinée à l’expérience et a été retirée du code de l’application après la capture des résultats. Les captures placées dans `docs/scrin/` restent locales ; ce dossier est ignoré par Git pour les nouveaux fichiers.

## Points restant à vérifier

Le job `semgrep` est défini dans `.github/workflows/ci.yml`, mais son exécution sur GitHub Actions reste à confirmer par une pull request. Le scan local ne vérifie pas le fonctionnement du job hébergé.
