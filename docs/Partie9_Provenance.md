# Partie 9 — Intégrité et provenance

## Objectif

Cette partie vérifie que le JAR livré est bien celui produit par le dépôt et le workflow attendus. Une attestation de provenance décrit le dépôt source, le commit et l’exécution GitHub Actions qui ont produit l’artefact. Elle ne prouve pas que le logiciel est sans vulnérabilité.

## Génération dans GitHub Actions

Le job `build` compile et teste l’application, puis publie `task-api-0.0.1-SNAPSHOT.jar` sous le nom d’artefact `task-api-jar`. Le job `provenance` télécharge ce JAR et génère son attestation avec `actions/attest`. Il s’exécute après un push sur `main`; il est ignoré pour les événements `pull_request`.

Les permissions d’attestation sont limitées au job `provenance` : `id-token: write` permet d’obtenir une identité OIDC pour la signature, `attestations: write` autorise l’enregistrement de l’attestation, et `artifact-metadata: write` autorise l’enregistrement des métadonnées de l’artefact.

## Vérifier le JAR et sa provenance

Après la fusion de la PR dans `main`, attendre que le workflow `Java CI` lancé par le push soit terminé avec succès. Dans PowerShell :

```powershell
gh run list --workflow "Java CI" --branch main --limit 5
```

Repérer l’identifiant du run réussi, puis télécharger le JAR publié par ce run en remplaçant `<RUN_ID>` :

```powershell
gh run download <RUN_ID> --name task-api-jar --dir .\target\provenance
```

Vérifier son attestation :

```powershell
gh attestation verify .\target\provenance\task-api-0.0.1-SNAPSHOT.jar --repo SOUKAINA-AIT-ALI/devsecops-task-api
```

Le résultat doit confirmer l’attestation et permettre d’identifier le dépôt, le workflow signataire, le commit et l’identité GitHub Actions associés.

## Démonstration d’une modification

Créer une copie modifiée dans `target`, qui est un dossier de travail local :

```powershell
Copy-Item .\target\provenance\task-api-0.0.1-SNAPSHOT.jar .\target\provenance\task-api-modified.jar
Add-Content -Path .\target\provenance\task-api-modified.jar -Value "modification de laboratoire" -Encoding ascii
gh attestation verify .\target\provenance\task-api-modified.jar --repo SOUKAINA-AIT-ALI/devsecops-task-api
```

La dernière commande doit échouer : le digest de la copie a changé et ne correspond plus au sujet signé par l’attestation d’origine. La copie sert uniquement à la démonstration locale.

## Rôle de Sigstore, Cosign et SLSA

- **Sigstore** fournit la signature sans clé permanente : GitHub Actions utilise une identité OIDC temporaire pour obtenir un certificat de signature et publier une preuve vérifiable.
- **Cosign** est un outil Sigstore de signature et de vérification, en particulier pour les images de conteneurs et les artefacts OCI. Il peut servir de solution de démonstration si les attestations GitHub ne sont pas disponibles.
- **SLSA** est un cadre de niveaux et d’exigences pour renforcer la chaîne de production logicielle. Une provenance indique les sources et le processus de construction; elle ne suffit pas, à elle seule, à établir un niveau SLSA supérieur ni à prouver l’absence de vulnérabilités.

## Résultats de l’exécution

| Vérification | Résultat |
|---|---|
| Run `Java CI` sur `main` et génération de l’attestation | Réussi; une attestation chargée depuis l’API GitHub |
| Vérification du JAR téléchargé | Réussie; digest SHA-256 `e4dbb8aa1477dc12fb1104f945ea48c086b27346e78ad5fac27ab6663bb259e` |
| Type de provenance | `https://slsa.dev/provenance/v1` |
| Dépôt source et dépôt signataire | `SOUKAINA-AIT-ALI/devsecops-task-api` |
| Workflow et identité signataires | `.github/workflows/ci.yml@refs/heads/main`; identité OIDC GitHub Actions (`https://token.actions.githubusercontent.com`) |
| Vérification de la copie modifiée | Échec attendu : l’API GitHub renvoie HTTP 404 pour son digest SHA-256 `d142cc4104b35e504d946405794f912c6d1eea31c11d6b7ce093cb9da3fe8cb9`; aucune attestation ne correspond à cette copie |

Références : [GitHub Artifact Attestations](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations), [actions/attest](https://github.com/actions/attest).
