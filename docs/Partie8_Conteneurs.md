# Partie 8 — Sécurité des conteneurs

## Dockerfile initial et durcissement

Le Dockerfile initial utilisait `eclipse-temurin:21-jre`, copiait le JAR dans `/app` et lançait Java en tant que `root`. Il ne déclarait pas de secret ni de variable contenant un secret.

Les changements appliqués sont :

- utilisation d'une image Eclipse Temurin JRE 21 basée sur Alpine, avec le tag précis `21.0.13.1_2-jre-alpine-3.24` ;
- attribution du JAR à l'UID/GID `10001:10001` avec `COPY --chown` ;
- exécution sous `USER 10001:10001`.

Un build multi-stage n'a pas été ajouté : le JAR est construit et testé par Maven avant `docker build`, puis l'image ne copie que ce JAR dans l'image d'exécution.

## Analyse Trivy de référence

Trivy 0.77.0 a scanné l'image initiale exportée en TAR, avec les sévérités `HIGH,CRITICAL` :

| Cible détectée | Résultat |
|---|---:|
| Paquets Ubuntu 26.04 | 6 entrées HIGH, 0 CRITICAL |
| `/usr/bin/pebble` (binaire Go détecté dans l'image) | 5 entrées HIGH, 0 CRITICAL |
| `app/app.jar` | 0 vulnérabilité HIGH/CRITICAL |

Exemples de vulnérabilités système affichées : `CVE-2026-136270` (glibc) et `CVE-2026-150246` (shadow-utils). Le scan a aussi signalé cinq vulnérabilités du binaire Go `pebble`. Ces résultats concernent l'image et ses composants détectés ; ils ne démontrent pas à eux seuls une exploitabilité de l'API.

## Analyse de l'image Alpine reconstruite

Après le passage à l'image Temurin Alpine, Trivy a détecté Alpine 3.24.4 et rapporté :

| Cible détectée | Résultat |
|---|---:|
| Paquets Alpine | 19 entrées HIGH, 0 CRITICAL |
| `app/app.jar` | 0 vulnérabilité HIGH/CRITICAL |

Les entrées concernent notamment BusyBox (`CVE-2026-124747`, `CVE-2026-140044`, `CVE-2026-38754`), OpenSSL (`CVE-2026-107494`, `CVE-2026-124709`) et SQLite (`CVE-2026-119373`, `CVE-2026-119374`, `CVE-2026-119379`, `CVE-2026-119586`). Plusieurs entrées concernent des paquets ou sous-paquets différents ; le total 19 représente les résultats de Trivy, pas nécessairement 19 CVE distinctes.

Trivy a affiché des versions corrigées pour certaines entrées, par exemple BusyBox `1.37.0-r35`, OpenSSL `3.5.10-r0` et SQLite `3.54.1-r0` ou `3.54.1-r1`. La tentative `apk upgrade --no-cache` n'a pas pu télécharger les index des dépôts Alpine : Docker renvoyait des erreurs DNS vers les miroirs officiels. La commande a été retirée du Dockerfile pour conserver un build reproductible ; les vulnérabilités système de l'image Alpine restent donc à traiter lors d'un prochain build avec accès aux dépôts.

## Contrôles de configuration et test fonctionnel

Après l'ajout de `USER 10001:10001`, `trivy config Dockerfile` ne signalait plus le contrôle HIGH DS-0002 sur l'utilisateur root. Il restait seulement DS-0026, recommandation LOW d'ajouter un `HEALTHCHECK`.

L'image finale s'est construite et l'application a démarré. Après le démarrage de Spring Boot, `GET /api/tasks` a renvoyé **HTTP 200** avec `[]`, résultat attendu pour une base sans tâche. Le premier appel, lancé trop tôt pendant le démarrage, avait échoué ; le second appel après le démarrage a réussi.

## Bilan

Le risque d'exécution du processus en root a été corrigé, et le fonctionnement de l'API a été vérifié. Le scan de l'image Alpine ne signale aucune vulnérabilité HIGH/CRITICAL dans le JAR, mais il signale 19 entrées HIGH dans les paquets système. Leur mise à jour n'a pas abouti à cause des erreurs DNS vers les dépôts Alpine. Le rapport ne présente donc pas ces vulnérabilités comme corrigées.

Les captures des scans et du test HTTP peuvent être conservées dans `docs/scrin/`, dossier ignoré par Git et réservé aux captures locales.
