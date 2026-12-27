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

## Fiches détaillées des scénarios

Chaque fiche reprend les sept éléments demandés en 12.1.

### Scénario 1 — finding SAST sur MD5

1. **Risque :** MD5 est vulnérable aux collisions et ne convient pas à un usage cryptographique qui dépend de la résistance aux collisions. Le code utilisé ici était uniquement un exemple de laboratoire.
2. **Outil et configuration :** Semgrep CE, règles `p/java`, exécuté dans le job GitHub Actions `Analyse SAST Semgrep`. L’option `--error` rend les findings bloquants.
3. **Procédure :** ajouter temporairement `SecurityGateDemo.java` avec `MessageDigest.getInstance("MD5")` sur `lab/security-gates`, puis ouvrir une PR.
4. **Résultat observé :** le job Semgrep a échoué; build et Gitleaks ont réussi. La règle détectée était `java.lang.security.audit.crypto.use-of-md5.use-of-md5`.
5. **Impact :** le code de démonstration n’était pas utilisé par l’API; le finding confirme que le gate signale un algorithme dangereux dans le code analysé.
6. **Correction ou prévention :** retirer le fichier temporaire de la branche avant fusion.
7. **Nouveau test :** après le push de suppression, le pipeline de la PR a réussi pour build, Semgrep et Gitleaks.

### Scénario 2 — secret fictif dans Git

1. **Risque :** une clé cloud réelle exposée dans un commit peut donner accès au compte associé; supprimer seulement le fichier ne révoque pas une clé réelle déjà publiée.
2. **Outil et configuration :** Gitleaks, scan de l’historique Git complet avec `fetch-depth: 0`, `git --redact`, image Docker épinglée par digest.
3. **Procédure :** utiliser une chaîne d’accès AWS explicitement fictive dans une branche de laboratoire, ouvrir la PR de test et observer le job Gitleaks.
4. **Résultat observé :** le check Gitleaks de la PR de test a échoué; build et Semgrep ont réussi. La PR a été fermée sans fusion et sa branche supprimée.
5. **Impact :** Gitleaks a montré qu’une valeur ressemblant à un secret bloque la CI. Aucune clé réelle n’a été utilisée.
6. **Correction ou prévention :** retirer la donnée fictive et fermer la branche de test. Pour un secret réel, le révoquer puis le renouveler; le scan de l’arbre après retrait a ensuite rapporté zéro fuite.
7. **Nouveau test :** les exécutions propres de `Java CI` après ce test ont passé le job Gitleaks.

### Scénario 3 — CVE dans Tomcat embarqué

1. **Risque :** `tomcat-embed-core` version `11.0.27` était concerné par `CVE-2026-118028`, classée CRITICAL par Trivy. La présence du composant ne prouve pas que l’API est directement exploitable.
2. **Outil et configuration :** Trivy 0.77.0, scanner de vulnérabilités Maven avec la base Trivy mise en cache et le dépôt Maven local pour éviter les réponses HTTP 429.
3. **Procédure :** scanner le `pom.xml`, examiner la version installée et la version corrigée, définir Tomcat `11.0.29`, puis relancer l’analyse.
4. **Résultat observé :** le premier scan a signalé une vulnérabilité CRITICAL et indiqué `11.0.29` comme version corrigée; le scan après mise à jour a rapporté zéro vulnérabilité.
5. **Impact :** le résultat établissait la présence d’un composant affecté, pas les conditions d’exploitation effectives dans cette application.
6. **Correction ou prévention :** fixer Tomcat à la version corrigée et réexaminer les versions transitives lors des prochains scans.
7. **Nouveau test :** le scan Trivy après mise à jour a rapporté zéro vulnérabilité dans `pom.xml`.

### Scénario 4 — Dockerfile exécuté en root

1. **Risque :** un processus root compromis a davantage de privilèges dans le conteneur.
2. **Outil et configuration :** Trivy 0.77.0, `config` sur le Dockerfile.
3. **Procédure :** analyser le Dockerfile initial, ajouter un utilisateur non privilégié et relancer Trivy.
4. **Résultat observé :** le premier scan a signalé `DS-0002` HIGH et `DS-0026` LOW. Après durcissement, `DS-0002` a disparu; seul `DS-0026` restait.
5. **Impact :** le contrôle root a été corrigé. La recommandation HEALTHCHECK restante est de faible gravité.
6. **Correction ou prévention :** utiliser `COPY --chown=10001:10001` et `USER 10001:10001`.
7. **Nouveau test :** Trivy config ne signalait plus `DS-0002`; le conteneur reconstruit a répondu HTTP 200 sur `/api/tasks` après démarrage.

**Limite de ce scénario :** le scan Trivy de l’image Alpine a encore signalé 19 entrées HIGH dans des paquets système. La mise à jour `apk` a échoué à cause d’erreurs DNS vers les dépôts Alpine; le rapport de la Partie 8 conserve ce résultat comme non corrigé.

### Scénario 5 — artefact modifié après attestation

1. **Risque :** un JAR remplacé ou modifié après le build ne doit pas être accepté comme l’artefact provenant du workflow attesté.
2. **Outil et configuration :** GitHub Artifact Attestations et GitHub CLI `gh attestation verify`, avec une provenance `https://slsa.dev/provenance/v1`.
3. **Procédure :** télécharger `task-api-jar`, vérifier le JAR, en faire une copie, ajouter du texte à la copie et vérifier celle-ci.
4. **Résultat observé :** le JAR original a été vérifié avec succès. La copie modifiée avait le digest `d142cc4104b35e504d946405794f912c6d1eea31c11d6b7ce093cb9da3fe8cb9`; l’API a renvoyé HTTP 404, sans attestation pour ce digest.
5. **Impact :** la vérification rejette la copie dont l’intégrité ne correspond plus à l’artefact attesté. Elle ne prouve pas que le logiciel original ne contient aucune vulnérabilité.
6. **Correction ou prévention :** écarter la copie et distribuer le JAR téléchargé depuis le run CI après vérification.
7. **Nouveau test :** la vérification du JAR original a réussi; celle de la copie modifiée a échoué comme attendu.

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
