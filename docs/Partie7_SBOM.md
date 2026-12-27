# Partie 7 — Inventaire logiciel (SBOM)

## Génération avec Syft

Syft v1.58.0 a généré un inventaire au format CycloneDX JSON à partir du JAR construit :

```powershell
docker run --rm -v "${PWD}:/project" anchore/syft:v1.58.0 scan /project/target/task-api-0.0.1-SNAPSHOT.jar -o table -o cyclonedx-json=/project/target/task-api.cdx.json
```

Le tableau affiche les composants embarqués dans l'application et leurs versions, notamment H2 2.5.252, Spring Boot 4.2.0, Hibernate 7.4.15.Final et Tomcat 11.0.29. Le fichier `target/task-api.cdx.json` décrit les composants identifiés dans le JAR d'exécution et leurs relations. Il est généré dans `target/`, un répertoire ignoré par Git.

## Vérification avec Trivy

Le SBOM CycloneDX a ensuite été analysé avec Trivy 0.77.0 :

```powershell
docker run --rm -v "${PWD}:/project:ro" -v "trivy-cache:/root/.cache/trivy" aquasec/trivy:0.77.0 --timeout 30m --cache-dir /root/.cache/trivy --db-repository ghcr.io/aquasecurity/trivy-db:2 sbom --scanners vuln /project/target/task-api.cdx.json
```

Résultat : **0 vulnérabilité détectée** dans les composants représentés par le SBOM au moment du scan. Trivy affiche un avertissement parce que le SBOM a été produit par Syft, un outil tiers. Cet avertissement ne signifie pas que le scan a échoué ; il invite à garder à l'esprit que l'identification des composants peut varier selon le générateur. Le scan Trivy direct de `pom.xml`, documenté dans la Partie 6, a également donné 0 vulnérabilité après la mise à jour de Tomcat.

## Intégration dans GitHub Actions

Après la compilation et les tests Maven, le workflow utilise Syft v1.58.0 pour générer `target/task-api.cdx.json` au format CycloneDX JSON. L'action Syft est épinglée sur le commit complet `dfcb83b97731532d72be422cbc51ee64adb6fd56` (v0.24.4). Le workflow publie ensuite le fichier sous l'artefact `task-api-sbom`, en conservant la permission générale `contents: read`.

Lors de l'exécution du workflow, vérifier dans l'onglet **Actions** que le job `build` réussit et que l'artefact `task-api-sbom` est disponible. Le JAR continue d'être publié séparément sous `task-api-jar`.

## Éléments de preuve

La sortie locale de Syft et le scan Trivy du SBOM peuvent être conservés en captures dans `docs/scrin/`. Ce dossier est ignoré par Git et les captures restent locales.
