# Partie 3 — Pipeline CI/CD

## 5.1 Pipeline initial

Le workflow est défini dans `.github/workflows/ci.yml`. Il démarre lors d’un push sur `main` ou d’une pull request vers `main`.

Le job s’exécute sur un runner Windows et réalise les étapes suivantes :

1. Récupérer le dépôt avec `actions/checkout`.
2. Installer Java 21 Temurin et activer le cache Maven.
3. Lancer `.\mvnw.cmd --batch-mode --no-transfer-progress verify`.
4. Compiler l’application, exécuter les tests JUnit et construire le JAR Spring Boot.
5. Publier `target/task-api-0.0.1-SNAPSHOT.jar` sous le nom d’artefact `task-api-jar`.

### Résultat observé

Le journal Maven de l’exécution GitHub Actions indique :

- 3 tests exécutés, 0 échec, 0 erreur et 0 test ignoré ;
- `BUILD SUCCESS` ;
- génération du JAR `task-api-0.0.1-SNAPSHOT.jar`.

GitHub affiche l’artefact `task-api-jar` dans le résumé de l’exécution. Le résumé affiche aussi son empreinte SHA-256. Cette exécution a réussi en environ une minute.

Le journal contient un avertissement Mockito concernant le chargement dynamique d’un agent Java. Il n’a pas fait échouer les tests. Il signale un changement possible dans de futures versions du JDK.

## 5.2 Sécurisation du pipeline

### Permissions et moindre privilège

Le workflow déclare explicitement `permissions: contents: read`. Il n’accorde pas de permission d’écriture au jeton `GITHUB_TOKEN`.

Le workflow ne référence aucun secret. Le traitement des pull requests utilise l’événement `pull_request`, sans `pull_request_target`.

### Actions GitHub

Les trois actions utilisées sont référencées par leur SHA de commit complet :

- `actions/checkout` — version commentée `v7.0.1` ;
- `actions/setup-java` — version commentée `v6.3.0` ;
- `actions/upload-artifact` — version commentée `v7.0.1`.

Le SHA complet évite qu’une référence de version mutable change de contenu sans modification du workflow.

### Protection de la branche

Une règle de protection a été créée dans les paramètres GitHub pour la branche `main`. Elle impose une pull request et la réussite du contrôle `build` avant fusion. Les approbations obligatoires sont désactivées.

### Intégrité de l’artefact

Le JAR est publié comme artefact GitHub Actions et son empreinte SHA-256 apparaît dans le résumé de l’exécution. Cette étape fournit une empreinte affichée par GitHub ; elle ne constitue pas une signature ni une attestation de provenance. La vérification de provenance est traitée dans la partie 9 du projet.

## Captures d’écran

Les preuves visuelles du workflow et de la règle de branche sont conservées dans `docs/scrin/` :

- `Capture d’écran 2026-12-27 093117.png` — liste des exécutions ;
- `Capture d’écran 2026-12-27 093306.png` — exécution réussie et artefact ;
- `Capture d’écran 2026-12-27 093703.png` — étapes du job `build` réussies ;
- `Capture d’écran 2026-12-27 101422.png` — règle de protection de `main`.
