# Partie 10 — Security Gates

## Politique de blocage

Une pull request ne doit pas être fusionnée si l’un des contrôles de sécurité ci-dessous échoue. Les défauts détectés doivent être corrigés puis les vérifications relancées. Les contrôles ne sont pas neutralisés par une exception globale.

| Gate | Contrôle et critère de blocage | Résultat attendu |
|---|---|---|
| SAST | Semgrep `p/java`; `--error` retourne un code non nul si le scan trouve au moins un finding | Le job `Analyse SAST Semgrep` échoue sur un défaut détecté |
| Secrets | Gitleaks analyse l’historique Git complet avec `git --redact` | Le job `Détection des secrets Gitleaks` échoue sur une valeur reconnue comme secret |

Le drapeau `--error` est nécessaire pour que `semgrep scan` retourne un code d’échec en présence de findings. Les jobs sont des contrôles du pipeline. Pour rendre leur réussite obligatoire avant toute fusion, les status checks Semgrep et Gitleaks doivent aussi être sélectionnés dans la règle de protection de `main`.

## Scénarios expérimentaux

| # | Scénario et risque | Outil | Observation et traitement |
|---|---|---|---|
| 1 | Appel à MD5, algorithme de hachage cryptographique faible | Semgrep | Le job SAST de la PR a échoué avec le fichier de laboratoire MD5. Après retrait du fichier, Semgrep a réussi sur la PR mise à jour. La règle correspondante est `java.lang.security.audit.crypto.use-of-md5.use-of-md5`. |
| 2 | Clé AWS fictive ajoutée dans une branche de laboratoire | Gitleaks | Le job Gitleaks a échoué sur la PR de test; la PR a été fermée sans fusion et la branche supprimée. La valeur était fictive. |
| 3 | Tomcat embarqué vulnérable, `CVE-2026-118028`, sévérité CRITICAL, version `11.0.27` | Trivy SCA | Une version corrigée `11.0.29` était disponible. Tomcat a été mis à jour et le scan Maven ultérieur a rapporté zéro vulnérabilité. |
| 4 | Dockerfile exécuté en root, règle Trivy `DS-0002` HIGH | Trivy config | Le compte a été remplacé par l’UID/GID non privilégié `10001:10001`. Le scan suivant ne trouvait plus `DS-0002`; il restait la recommandation LOW `DS-0026` sur HEALTHCHECK. |
| 5 | Copie du JAR attesté modifiée après le build | GitHub CLI | La vérification du JAR original a réussi. La copie modifiée avait un autre digest et GitHub a répondu HTTP 404, sans attestation correspondante. |

Les scénarios 3 et 4 sont des analyses locales documentées dans les parties SCA et conteneurs. Ils complètent les essais de blocage SAST et secrets en couvrant les vulnérabilités de dépendances, la configuration Docker et l’intégrité d’un artefact.

## Évaluation des faux positifs et exceptions

Chaque finding doit être examiné dans son contexte avant de proposer une correction. Une règle qui signale un comportement réellement dangereux est traitée; une fausse alerte éventuelle doit être justifiée et l’exception limitée à la règle et à la ligne concernées. Aucun finding n’est ignoré globalement dans le pipeline.

## État des essais de la Partie 10

| Vérification | État |
|---|---|
| Règle de blocage Semgrep avec `--error` | Configurée; échec observé sur l’exemple MD5 |
| Gate Gitleaks | Échec observé sur une PR de test antérieure |
| Correction puis succès du pipeline après l’essai SAST | Réussi après retrait du fichier temporaire; build, Semgrep et Gitleaks verts |
| Attestation sur la PR de test | Ignorée, conformément à la condition push sur `main` |
| Captures des jobs en échec et après correction | À conserver localement dans `docs/scrin/` |

Références : [codes de sortie de Semgrep CE](https://docs.semgrep.dev/customize-semgrep-ce), [GitHub Artifact Attestations](https://docs.github.com/en/actions/how-tos/secure-your-work/use-artifact-attestations/use-artifact-attestations).
